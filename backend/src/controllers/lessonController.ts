import { Request, Response } from 'express';
import Lesson from '../models/Lesson';

// Admin: Add Lesson
export const addLesson = async (req: Request, res: Response) => {
    try {
        const { courseId } = req.params;
        const { title, videoUrl, position } = req.body;
        const lesson = new Lesson({
            course: courseId,
            title,
            videoUrl,
            position,
        });
        await lesson.save();
        res.status(201).json(lesson);
    } catch (error) {
        res.status(500).json({ message: 'Error adding lesson', error });
    }
};

// Admin: Update Lesson
export const updateLesson = async (req: Request, res: Response) => {
    try {
        const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
        res.json(lesson);
    } catch (error) {
        res.status(500).json({ message: 'Error updating lesson', error });
    }
};

// Admin: Delete Lesson
export const deleteLesson = async (req: Request, res: Response) => {
    try {
        const lesson = await Lesson.findByIdAndDelete(req.params.id);
        if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
        res.json({ message: 'Lesson deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting lesson', error });
    }
};
