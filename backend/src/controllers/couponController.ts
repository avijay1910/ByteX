import { Request, Response } from 'express';
import Coupon from '../models/Coupon';

// Admin: Create Coupon
export const createCoupon = async (req: Request, res: Response) => {
    try {
        const { code, discountType, value, expiry, usageLimit } = req.body;
        const coupon = new Coupon({
            code,
            discountType,
            value,
            expiry,
            usageLimit,
        });
        await coupon.save();
        res.status(201).json(coupon);
    } catch (error) {
        res.status(500).json({ message: 'Error creating coupon', error });
    }
};

// Admin: Get All Coupons
export const getAllCoupons = async (req: Request, res: Response) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json(coupons);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching coupons', error });
    }
};

// Admin: Update Coupon
export const updateCoupon = async (req: Request, res: Response) => {
    try {
        const { code } = req.params;
        const coupon = await Coupon.findOneAndUpdate({ code }, req.body, { new: true });
        if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
        res.json(coupon);
    } catch (error) {
        res.status(500).json({ message: 'Error updating coupon', error });
    }
};

// Admin: Delete Coupon
export const deleteCoupon = async (req: Request, res: Response) => {
    try {
        const { code } = req.params;
        const coupon = await Coupon.findOneAndDelete({ code });
        if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
        res.json({ message: 'Coupon deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting coupon', error });
    }
};

// Student: Validate Coupon
export const validateCoupon = async (req: Request, res: Response) => {
    try {
        const { code, courseId } = req.body;
        const coupon = await Coupon.findOne({ code, active: true });

        if (!coupon) {
            return res.status(404).json({ message: 'Invalid coupon code' });
        }

        if (new Date() > coupon.expiry) {
            return res.status(400).json({ message: 'Coupon expired' });
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({ message: 'Coupon usage limit exceeded' });
        }

        // Calculate discount (logic can be expanded if we need course price here)
        // For now just returning coupon details so frontend/backend order creation can use it
        res.json(coupon);
    } catch (error) {
        res.status(500).json({ message: 'Error validating coupon', error });
    }
};
