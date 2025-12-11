"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import CreateCourseModal from '@/components/CreateCourseModal';
import CreateCouponModal from '@/components/CreateCouponModal';
import EditCourseModal from '@/components/EditCourseModal';

export default function AdminDashboardPage() {
    const { user, token } = useAuth();
    const [stats, setStats] = useState({ users: 0, courses: 0, orders: 0, revenue: 0 });
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
    const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<any>(null);

    const fetchStats = async () => {
        if (!token) return;
        try {
            // Fetch courses count
            const coursesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/admin/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const coursesData = await coursesRes.json();
            setCourses(coursesData);

            // Fetch orders count and revenue
            const ordersRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/admin/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const ordersData = await ordersRes.json();

            // Calculate revenue
            const totalRevenue = ordersData.reduce((acc: number, order: any) => {
                return order.status === 'PAID' ? acc + order.amount : acc;
            }, 0);

            setStats({
                users: 0, // Placeholder until we have a user stats endpoint
                courses: coursesData.length || 0,
                orders: ordersData.length || 0,
                revenue: totalRevenue
            });

        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [token]);

    const handleEditCourse = (course: any) => {
        setSelectedCourse(course);
        setIsEditModalOpen(true);
    };

    const handleDeleteCourse = async (courseId: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/${courseId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                fetchStats();
            }
        } catch (error) {
            console.error('Error deleting course:', error);
        }
    };

    const handleTogglePublish = async (courseId: string) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/${courseId}/publish`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                fetchStats();
            }
        } catch (error) {
            console.error('Error toggling publish:', error);
        }
    };

    if (user?.role !== 'ADMIN') {
        return <div className="text-center py-20 text-red-500">Access Denied</div>;
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="mb-12">
                <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
                <p className="text-text-secondary">Manage your platform</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Total Students', value: stats.users }, // Placeholder
                    { label: 'Total Courses', value: stats.courses },
                    { label: 'Total Orders', value: stats.orders },
                    { label: 'Total Revenue', value: `₹${stats.revenue}` },
                ].map((stat, i) => (
                    <div key={i} className="p-6 rounded-xl bg-surface border border-white/10">
                        <p className="text-text-secondary text-sm mb-1">{stat.label}</p>
                        <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                <div className="p-6 rounded-xl bg-surface border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-4">Recent Orders</h3>
                    <p className="text-text-secondary">Order list implementation pending...</p>
                </div>
                <div className="p-6 rounded-xl bg-surface border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
                    <div className="space-y-2">
                        <button
                            onClick={() => setIsCourseModalOpen(true)}
                            className="w-full p-3 text-left rounded bg-white/5 hover:bg-white/10 text-white transition-colors"
                        >
                            + Create New Course
                        </button>
                        <button
                            onClick={() => setIsCouponModalOpen(true)}
                            className="w-full p-3 text-left rounded bg-white/5 hover:bg-white/10 text-white transition-colors"
                        >
                            + Create Coupon
                        </button>
                    </div>
                </div>
            </div>

            {/* Course Management Section */}
            <div className="p-6 rounded-xl bg-surface border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6">Manage Courses</h3>

                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <span className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></span>
                    </div>
                ) : courses.length === 0 ? (
                    <p className="text-text-secondary text-center py-8">No courses yet. Create your first course!</p>
                ) : (
                    <div className="space-y-4">
                        {courses.map((course) => (
                            <div key={course._id} className="p-4 rounded-lg bg-black/20 border border-white/5 flex items-center justify-between">
                                <div className="flex-grow">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h4 className="text-white font-medium">{course.title}</h4>
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${course.published
                                                ? 'bg-green-500/20 text-green-500 border border-green-500/20'
                                                : 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/20'
                                            }`}>
                                            {course.published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                    <p className="text-text-secondary text-sm line-clamp-1">{course.description}</p>
                                    <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                                        <span>Category: {course.category}</span>
                                        <span>Price: ₹{course.price}</span>
                                        {course.discountPrice && <span>Discount: ₹{course.discountPrice}</span>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 ml-4">
                                    <button
                                        onClick={() => handleEditCourse(course)}
                                        className="px-3 py-2 rounded bg-primary/10 hover:bg-primary/20 text-primary text-sm transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleTogglePublish(course._id)}
                                        className="px-3 py-2 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-sm transition-colors"
                                    >
                                        {course.published ? 'Unpublish' : 'Publish'}
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCourse(course._id)}
                                        className="px-3 py-2 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <CreateCourseModal
                isOpen={isCourseModalOpen}
                onClose={() => setIsCourseModalOpen(false)}
                onSuccess={fetchStats}
            />
            <CreateCouponModal
                isOpen={isCouponModalOpen}
                onClose={() => setIsCouponModalOpen(false)}
                onSuccess={fetchStats}
            />
            <EditCourseModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={fetchStats}
                course={selectedCourse}
            />
        </div>
    );
}
