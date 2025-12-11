import express from 'express';
import { createReview, getCourseReviews, deleteReview } from '../controllers/reviewController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, createReview);
router.get('/:courseId', getCourseReviews);
router.delete('/:id', authenticate, requireAdmin, deleteReview);

export default router;
