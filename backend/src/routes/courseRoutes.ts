import express from 'express';
import {
    createCourse,
    updateCourse,
    deleteCourse,
    togglePublish,
    getPublicCourses,
    getCourseBySlug,
    getAllCourses,
} from '../controllers/courseController';
import { addLesson } from '../controllers/lessonController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Public
router.get('/public', getPublicCourses);
router.get('/:slug', getCourseBySlug);

// Admin
router.post('/', authenticate, requireAdmin, createCourse);
router.get('/admin/all', authenticate, requireAdmin, getAllCourses); // Helper for admin dashboard
router.put('/:id', authenticate, requireAdmin, updateCourse);
router.delete('/:id', authenticate, requireAdmin, deleteCourse);
router.post('/:id/publish', authenticate, requireAdmin, togglePublish);

// Lessons nested under courses
router.post('/:courseId/lessons', authenticate, requireAdmin, addLesson);

export default router;
