import mongoose, { Schema, Document } from 'mongoose';

export interface ICourse extends Document {
    title: string;
    description: string;
    category: string;
    price: number;
    discountPrice?: number;
    thumbnail?: string;
    slug: string;
    published: boolean;
    instructor: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const CourseSchema: Schema = new Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        category: { type: String, required: true },
        price: { type: Number, required: true },
        discountPrice: { type: Number },
        thumbnail: { type: String },
        slug: { type: String, required: true, unique: true },
        published: { type: Boolean, default: false },
        instructor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

export default mongoose.model<ICourse>('Course', CourseSchema);
