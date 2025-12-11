import { Request, Response } from 'express';
import Enrollment from '../models/Enrollment';
import LessonProgress from '../models/LessonProgress';
import Course from '../models/Course';
import Lesson from '../models/Lesson';
import { AuthRequest } from '../middleware/auth';

// Student: Get Dashboard (Enrolled Courses + Progress)
export const getStudentDashboard = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const enrollments = await Enrollment.find({ user: userId }).populate('course');

        const dashboardData = await Promise.all(
            enrollments.map(async (enrollment) => {
                const course = enrollment.course as any;
                const totalLessons = await Lesson.countDocuments({ course: course._id });
                const completedLessons = await LessonProgress.countDocuments({
                    user: userId,
                    course: course._id,
                });

                return {
                    course: {
                        _id: course._id,
                        title: course.title,
                        thumbnail: course.thumbnail,
                        slug: course.slug,
                    },
                    progress: {
                        completedLessons,
                        totalLessons,
                        percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
                    },
                };
            })
        );

        res.json(dashboardData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard', error });
    }
};

// Student: Mark Lesson Completed
export const completeLesson = async (req: AuthRequest, res: Response) => {
    try {
        const { courseId, lessonId } = req.body;
        const userId = req.user?.userId;

        // Check enrollment
        const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (!enrollment) {
            return res.status(403).json({ message: 'Not enrolled in this course' });
        }

        // Create or update progress
        await LessonProgress.findOneAndUpdate(
            { user: userId, lesson: lessonId },
            { user: userId, course: courseId, lesson: lessonId, completedAt: new Date() },
            { upsert: true, new: true }
        );

        // Calculate new progress
        const totalLessons = await Lesson.countDocuments({ course: courseId });
        const completedLessons = await LessonProgress.countDocuments({
            user: userId,
            course: courseId,
        });

        res.json({
            completedLessons,
            totalLessons,
            courseCompleted: completedLessons === totalLessons,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating progress', error });
    }
};

// Student: Get Progress for a Course (to show checks in UI)
export const getCourseProgress = async (req: AuthRequest, res: Response) => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;

        const progress = await LessonProgress.find({ user: userId, course: courseId }).select('lesson');
        const completedLessonIds = progress.map(p => p.lesson);

        res.json({ completedLessonIds });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching course progress', error });
    }
}
