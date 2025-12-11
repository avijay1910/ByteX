import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    password?: string;
    role: 'STUDENT' | 'ADMIN';
    name?: string;
    avatar?: string;
    emailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema(
    {
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
        name: { type: String },
        avatar: { type: String },
        emailVerified: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
