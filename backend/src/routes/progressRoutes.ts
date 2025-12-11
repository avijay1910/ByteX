import express from 'express';
import { getStudentDashboard, completeLesson, getCourseProgress } from '../controllers/progressController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/dashboard', authenticate, getStudentDashboard);
router.post('/complete', authenticate, completeLesson);
router.get('/:courseId', authenticate, getCourseProgress);

export default router;
