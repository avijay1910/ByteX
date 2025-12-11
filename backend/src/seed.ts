import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from './models/User';
import Course from './models/Course';
import Lesson from './models/Lesson';
import Coupon from './models/Coupon';

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Course.deleteMany({});
        await Lesson.deleteMany({});
        await Coupon.deleteMany({});

        // Create Users
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@bytex.com',
            password: hashedPassword,
            role: 'ADMIN',
            emailVerified: true,
        });

        const student1 = await User.create({
            name: 'Student One',
            email: 'student1@bytex.com',
            password: hashedPassword,
            role: 'STUDENT',
            emailVerified: true,
        });

        const student2 = await User.create({
            name: 'Student Two',
            email: 'student2@bytex.com',
            password: hashedPassword,
            role: 'STUDENT',
            emailVerified: true,
        });

        console.log('Users created');

        // Create Courses
        const course1 = await Course.create({
            title: 'Intro to Cybersecurity',
            description: 'Learn the basics of cybersecurity and how to protect systems.',
            category: 'Cybersecurity',
            price: 4999,
            discountPrice: 2999,
            thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
            slug: 'intro-to-cybersecurity',
            published: true,
            instructor: admin._id,
        });

        const course2 = await Course.create({
            title: 'Web Dev Basics',
            description: 'Master HTML, CSS, and JavaScript from scratch.',
            category: 'Web Development',
            price: 3999,
            discountPrice: 1999,
            thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
            slug: 'web-dev-basics',
            published: true,
            instructor: admin._id,
        });

        const course3 = await Course.create({
            title: 'AI & ML Foundations',
            description: 'Understand the core concepts of Artificial Intelligence.',
            category: 'AI & ML',
            price: 5999,
            discountPrice: 4999,
            thumbnail: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=800&q=80',
            slug: 'ai-ml-foundations',
            published: true,
            instructor: admin._id,
        });

        console.log('Courses created');

        // Create Lessons
        await Lesson.create([
            {
                course: course1._id,
                title: 'What is Cybersecurity?',
                videoUrl: 'https://www.youtube.com/watch?v=inWWhr5tnEA',
                position: 1,
            },
            {
                course: course1._id,
                title: 'Common Threats',
                videoUrl: 'https://www.youtube.com/watch?v=v708z67aplM',
                position: 2,
            },
            {
                course: course2._id,
                title: 'HTML Basics',
                videoUrl: 'https://www.youtube.com/watch?v=qz0aGYrrlhU',
                position: 1,
            },
            {
                course: course2._id,
                title: 'CSS Styling',
                videoUrl: 'https://www.youtube.com/watch?v=1Rs2ND1ryYc',
                position: 2,
            },
            {
                course: course3._id,
                title: 'Intro to AI',
                videoUrl: 'https://www.youtube.com/watch?v=2ePf9rue1Ao',
                position: 1,
            },
        ]);

        console.log('Lessons created');

        // Create Coupons
        await Coupon.create([
            {
                code: 'WELCOME20',
                discountType: 'PERCENTAGE',
                value: 20,
                expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                usageLimit: 100,
            },
            {
                code: 'FLAT100',
                discountType: 'FLAT',
                value: 100,
                expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                usageLimit: 20,
            },
        ]);

        console.log('Coupons created');

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seed();
