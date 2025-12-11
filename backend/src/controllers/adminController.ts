import { Request, Response } from 'express';
import User from '../models/User';
import Course from '../models/Course';
import Order from '../models/Order';

// Admin: Get Dashboard Stats
export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'STUDENT' });
        const totalCourses = await Course.countDocuments();
        const totalOrders = await Order.countDocuments();

        const paidOrders = await Order.find({ status: 'PAID' });
        const totalRevenue = paidOrders.reduce((acc, order) => acc + order.amount, 0);

        res.json({
            totalStudents,
            totalCourses,
            totalOrders,
            totalRevenue,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard stats', error });
    }
};
