import express from 'express';
import { getDashboardStats } from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/dashboard/overview', authenticate, requireAdmin, getDashboardStats);

export default router;
