import { Request, Response } from 'express';
import Course from '../models/Course';
import Lesson from '../models/Lesson';
import { AuthRequest } from '../middleware/auth';
import Review from '../models/Review';

// Admin: Create Course
export const createCourse = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, category, price, discountPrice, thumbnail, slug } = req.body;
        const course = new Course({
            title,
            description,
            category,
            price,
            discountPrice,
            thumbnail,
            slug,
            instructor: req.user?.userId,
        });
        await course.save();
        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error creating course', error });
    }
};

// Admin: Update Course
export const updateCourse = async (req: Request, res: Response) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error updating course', error });
    }
};

// Admin: Delete Course
export const deleteCourse = async (req: Request, res: Response) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        // Also delete lessons
        await Lesson.deleteMany({ course: req.params.id });
        res.json({ message: 'Course deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting course', error });
    }
};

// Admin: Publish/Unpublish
export const togglePublish = async (req: Request, res: Response) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        course.published = !course.published;
        await course.save();
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error updating course', error });
    }
};

// Public: Get Published Courses
export const getPublicCourses = async (req: Request, res: Response) => {
    try {
        const courses = await Course.find({ published: true }).select('-instructor');

        // Calculate average rating for each course
        const coursesWithRating = await Promise.all(courses.map(async (course) => {
            const reviews = await Review.find({ course: course._id });
            const avgRating = reviews.length > 0
                ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
                : 0;
            return { ...course.toObject(), avgRating, reviewCount: reviews.length };
        }));

        res.json(coursesWithRating);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching courses', error });
    }
};

// Public: Get Course Details
export const getCourseBySlug = async (req: Request, res: Response) => {
    try {
        const course = await Course.findOne({ slug: req.params.slug }).populate('instructor', 'name');
        if (!course) return res.status(404).json({ message: 'Course not found' });

        const lessons = await Lesson.find({ course: course._id }).sort({ position: 1 });
        const reviews = await Review.find({ course: course._id }).populate('user', 'name');

        const avgRating = reviews.length > 0
            ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
            : 0;

        res.json({ course: { ...course.toObject(), avgRating, reviewCount: reviews.length }, lessons, reviews });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching course', error });
    }
};

// Admin: Get All Courses
export const getAllCourses = async (req: Request, res: Response) => {
    try {
        const courses = await Course.find().sort({ createdAt: -1 });
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching courses', error });
    }
};
