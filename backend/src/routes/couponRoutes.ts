import express from 'express';
import {
    createCoupon,
    getAllCoupons,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
} from '../controllers/couponController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Public/Student
router.post('/validate', authenticate, validateCoupon);

// Admin
router.post('/', authenticate, requireAdmin, createCoupon);
router.get('/', authenticate, requireAdmin, getAllCoupons);
router.put('/:code', authenticate, requireAdmin, updateCoupon);
router.delete('/:code', authenticate, requireAdmin, deleteCoupon);

export default router;
