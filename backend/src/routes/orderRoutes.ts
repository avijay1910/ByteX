import express from 'express';
import { createOrder, verifyPayment, getAllOrders } from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

// Student
router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verifyPayment);

// Admin
router.get('/admin/all', authenticate, requireAdmin, getAllOrders);

export default router;
