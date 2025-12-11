import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
    code: string;
    discountType: 'PERCENTAGE' | 'FLAT';
    value: number;
    expiry: Date;
    usageLimit: number;
    usedCount: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CouponSchema: Schema = new Schema(
    {
        code: { type: String, required: true, unique: true },
        discountType: { type: String, enum: ['PERCENTAGE', 'FLAT'], required: true },
        value: { type: Number, required: true },
        expiry: { type: Date, required: true },
        usageLimit: { type: Number, required: true },
        usedCount: { type: Number, default: 0 },
        active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model<ICoupon>('Coupon', CouponSchema);
