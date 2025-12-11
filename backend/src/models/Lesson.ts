import mongoose, { Schema, Document } from 'mongoose';

export interface ILesson extends Document {
    course: mongoose.Types.ObjectId;
    title: string;
    videoUrl: string;
    position: number;
    createdAt: Date;
    updatedAt: Date;
}

const LessonSchema: Schema = new Schema(
    {
        course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
        title: { type: String, required: true },
        videoUrl: { type: String, required: true },
        position: { type: Number, required: true },
    },
    { timestamps: true }
);

export default mongoose.model<ILesson>('Lesson', LessonSchema);
