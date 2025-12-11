import express from 'express';
import { updateLesson, deleteLesson } from '../controllers/lessonController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Admin
router.put('/:id', authenticate, requireAdmin, updateLesson);
router.delete('/:id', authenticate, requireAdmin, deleteLesson);

export default router;
