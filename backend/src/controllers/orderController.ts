import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order';
import Course from '../models/Course';
import Coupon from '../models/Coupon';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/auth';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'dummy',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy',
});

// Create Order
export const createOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { courseId, couponCode } = req.body;
        const userId = req.user?.userId;

        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (existingEnrollment) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        let amount = course.discountPrice || course.price;

        // Apply Coupon
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode, active: true });
            if (coupon) {
                if (new Date() > coupon.expiry || coupon.usedCount >= coupon.usageLimit) {
                    // Coupon invalid, ignore or return error? Let's ignore and proceed with normal price or return error.
                    // Better to return error if user explicitly tried to use it.
                    return res.status(400).json({ message: 'Coupon invalid or expired' });
                }

                if (coupon.discountType === 'PERCENTAGE') {
                    amount = amount - (amount * coupon.value) / 100;
                } else {
                    amount = amount - coupon.value;
                }
                amount = Math.max(0, amount); // Ensure no negative price
            } else {
                return res.status(400).json({ message: 'Invalid coupon code' });
            }
        }

        const paymentMode = process.env.PAYMENT_MODE || 'DUMMY';

        if (paymentMode === 'DUMMY') {
            // DUMMY MODE
            const order = new Order({
                user: userId,
                course: courseId,
                amount,
                status: 'PAID',
                orderId: `DUMMY_ORDER_${Date.now()}`,
                transactionId: `DUMMY_TX_${Date.now()}`,
                paymentProvider: 'DUMMY',
                couponCode,
            });
            await order.save();

            // Create Enrollment
            const enrollment = new Enrollment({ user: userId, course: courseId });
            await enrollment.save();

            // Update Coupon Usage
            if (couponCode) {
                await Coupon.findOneAndUpdate({ code: couponCode }, { $inc: { usedCount: 1 } });
            }

            return res.json({
                success: true,
                mode: 'DUMMY',
                message: 'Dummy payment successful. Enrollment created.',
                orderId: order._id,
            });
        } else {
            // RAZORPAY MODE
            const options = {
                amount: Math.round(amount * 100), // amount in paisa
                currency: 'INR',
                receipt: `receipt_${Date.now()}`,
            };

            const rzpOrder = await razorpay.orders.create(options);

            const order = new Order({
                user: userId,
                course: courseId,
                amount,
                status: 'PENDING',
                orderId: rzpOrder.id,
                paymentProvider: 'RAZORPAY',
                couponCode,
            });
            await order.save();

            return res.json({
                success: true,
                mode: 'RAZORPAY',
                orderId: rzpOrder.id,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                key: process.env.RAZORPAY_KEY_ID,
            });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error creating order', error });
    }
};

// Verify Payment (Razorpay only)
export const verifyPayment = async (req: AuthRequest, res: Response) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body;
        const userId = req.user?.userId;

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
            .update(body.toString())
            .digest('hex');

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            // Update Order
            const order = await Order.findOne({ orderId: razorpay_order_id });
            if (order) {
                order.status = 'PAID';
                order.transactionId = razorpay_payment_id;
                await order.save();

                // Create Enrollment
                await Enrollment.create({ user: userId, course: courseId });

                // Update Coupon Usage
                if (order.couponCode) {
                    await Coupon.findOneAndUpdate({ code: order.couponCode }, { $inc: { usedCount: 1 } });
                }

                res.json({ success: true, message: 'Payment verified, enrollment created.' });
            } else {
                res.status(404).json({ message: 'Order not found' });
            }
        } else {
            // Mark order as failed
            await Order.findOneAndUpdate({ orderId: razorpay_order_id }, { status: 'FAILED' });
            res.status(400).json({ success: false, message: 'Invalid signature' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error verifying payment', error });
    }
};

// Admin: Get All Orders
export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .populate('course', 'title')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};
