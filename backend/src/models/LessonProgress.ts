import mongoose, { Schema, Document } from 'mongoose';

export interface ILessonProgress extends Document {
    user: mongoose.Types.ObjectId;
    course: mongoose.Types.ObjectId;
    lesson: mongoose.Types.ObjectId;
    completedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const LessonProgressSchema: Schema = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
        lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
        completedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

LessonProgressSchema.index({ user: 1, lesson: 1 }, { unique: true });

export default mongoose.model<ILessonProgress>('LessonProgress', LessonProgressSchema);
