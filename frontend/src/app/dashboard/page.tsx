"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/Button';

export default function DashboardPage() {
    const { user, token } = useAuth();
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!token) return;

        const fetchEnrollments = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/enrollments`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    setEnrollments(data);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchEnrollments();
    }, [token]);

    if (isLoading) return <div className="flex justify-center py-20"><span className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></span></div>;

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="mb-12">
                <h1 className="text-3xl font-bold text-white mb-2">My Learning</h1>
                <p className="text-text-secondary">Welcome back, {user?.name}</p>
            </div>

            {enrollments.length === 0 ? (
                <div className="text-center py-20 bg-surface rounded-2xl border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-2">You haven't enrolled in any courses yet.</h3>
                    <p className="text-text-secondary mb-6">Start your learning journey today.</p>
                    <Link href="/courses">
                        <Button>Browse Courses</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {enrollments.map((enrollment) => (
                        <div key={enrollment.id} className="bg-surface rounded-2xl border border-white/10 overflow-hidden flex flex-col">
                            <div className="h-40 bg-gray-800 relative">
                                {enrollment.course.thumbnail && (
                                    <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="w-full h-full object-cover" />
                                )}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                                    <div
                                        className="h-full bg-primary transition-all duration-500"
                                        style={{ width: `${enrollment.progress}%` }}
                                    />
                                </div>
                            </div>
                            <div className="p-6 flex flex-col flex-grow">
                                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{enrollment.course.title}</h3>
                                <div className="flex items-center justify-between text-sm text-text-secondary mb-6">
                                    <span>{enrollment.progress}% Complete</span>
                                    <span>{enrollment.completedLessons}/{enrollment.totalLessons} Lessons</span>
                                </div>
                                <Link href={`/courses/${enrollment.courseId}`} className="mt-auto">
                                    <Button className="w-full" variant="outline">
                                        {enrollment.progress > 0 ? 'Continue Learning' : 'Start Course'}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
