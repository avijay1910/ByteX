import { Request, Response } from 'express';
import Review from '../models/Review';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/auth';

// Student: Create Review
export const createReview = async (req: AuthRequest, res: Response) => {
    try {
        const { courseId, rating, comment } = req.body;
        const userId = req.user?.userId;

        // Check enrollment
        const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (!enrollment) {
            return res.status(403).json({ message: 'You must be enrolled to review this course.' });
        }

        // Check if already reviewed
        const existingReview = await Review.findOne({ user: userId, course: courseId });
        if (existingReview) {
            return res.status(400).json({ message: 'You have already reviewed this course.' });
        }

        const review = new Review({
            user: userId,
            course: courseId,
            rating,
            comment,
        });
        await review.save();
        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: 'Error creating review', error });
    }
};

// Public: Get Reviews for a Course
export const getCourseReviews = async (req: Request, res: Response) => {
    try {
        const { courseId } = req.params;
        const reviews = await Review.find({ course: courseId }).populate('user', 'name').sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reviews', error });
    }
};

// Admin: Delete Review
export const deleteReview = async (req: Request, res: Response) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        res.json({ message: 'Review deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting review', error });
    }
};
