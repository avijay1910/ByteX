"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { useRazorpay } from 'react-razorpay';

export default function CourseDetailsPage() {
    const { id } = useParams();
    const { user, token } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [course, setCourse] = useState<any>(null);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [activeLesson, setActiveLesson] = useState<any>(null);
    const [couponCode, setCouponCode] = useState('');
    const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);
    const [couponError, setCouponError] = useState('');
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setCourse(data);
                    if (data.lessons && data.lessons.length > 0) {
                        setActiveLesson(data.lessons[0]);
                    }
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        const checkEnrollment = async () => {
            if (!token) return;
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/enrollments`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const enrollments = await res.json();
                    const enrolled = enrollments.find((e: any) => e.courseId === id);
                    if (enrolled) setIsEnrolled(true);
                }
            } catch (error) {
                console.error(error);
            }
        };

        fetchCourse();
        checkEnrollment();

        // Handle success/cancel from Stripe
        if (searchParams.get('success')) {
            // Ideally show a success toast
            router.replace(`/courses/${id}`);
        }
    }, [id, token, searchParams, router]);

    const handleApplyCoupon = async () => {
        setCouponError('');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/coupons/validate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ code: couponCode }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Invalid coupon');
            }

            const coupon = await res.json();
            let newPrice = course.price;
            if (coupon.discountType === 'PERCENTAGE') {
                newPrice = course.price - (course.price * coupon.value / 100);
            } else {
                newPrice = Math.max(0, course.price - coupon.value);
            }
            setDiscountedPrice(newPrice);
        } catch (error: any) {
            setCouponError(error.message);
            setDiscountedPrice(null);
        }
    };

    const { Razorpay } = useRazorpay();

    const handleBuy = async () => {
        if (!user) {
            router.push(`/login?redirect=/courses/${id}`);
            return;
        }

        setIsCheckingOut(true);
        try {
            // 1. Create Order
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/create-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    courseId: id,
                    couponCode: discountedPrice !== null ? couponCode : undefined
                }),
            });

            const orderData = await res.json();
            if (!res.ok) throw new Error(orderData.message || 'Failed to create order');

            // 2. Open Razorpay
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "ByteX",
                description: course.title,
                image: "https://placehold.co/100x100?text=ByteX", // Placeholder logo
                order_id: orderData.id,
                handler: async (response: any) => {
                    // 3. Verify Payment
                    try {
                        const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/verify`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                courseId: id,
                                couponCode: discountedPrice !== null ? couponCode : undefined
                            })
                        });

                        if (verifyRes.ok) {
                            setIsEnrolled(true);
                            // Ideally show success toast
                        } else {
                            console.error('Payment verification failed');
                        }
                    } catch (err) {
                        console.error('Verification error', err);
                    }
                },
                prefill: {
                    name: user.name || '',
                    email: user.email || '',
                },
                theme: {
                    color: "#00f3ff",
                },
            };

            const rzp1 = new Razorpay(options);
            rzp1.open();
        } catch (error) {
            console.error('Checkout error:', error);
        } finally {
            setIsCheckingOut(false);
        }
    };

    const handleMarkComplete = async (lessonId: string) => {
        if (!token) return;
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/enrollments/progress`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ courseId: id, lessonId }),
            });
            // Could update local state to show completion
        } catch (error) {
            console.error(error);
        }
    };

    if (isLoading) return <div className="flex justify-center py-20"><span className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></span></div>;
    if (!course) return <div className="text-center py-20 text-white">Course not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2">
                    {isEnrolled ? (
                        <div className="bg-black rounded-xl overflow-hidden border border-white/10 aspect-video mb-6 relative">
                            {activeLesson ? (
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${activeLesson.videoUrl.split('v=')[1] || activeLesson.videoUrl.split('/').pop()}?rel=0`}
                                    className="absolute inset-0 w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-text-secondary">Select a lesson to start watching</div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-surface rounded-xl overflow-hidden border border-white/10 mb-6 relative aspect-video">
                            {course.thumbnail && (
                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover opacity-50" />
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold text-white mb-4">Enroll to watch lessons</h2>
                                    <Button size="lg" onClick={handleBuy}>Buy Now for ${course.price}</Button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">{course.title}</h1>
                        <p className="text-text-secondary mb-4">{course.description}</p>
                        <div className="flex items-center gap-4 text-sm text-text-secondary">
                            <span>Instructor: {course.instructor.name}</span>
                            <span>Category: {course.category}</span>
                        </div>
                    </div>

                    {/* Reviews Section (Basic) */}
                    <div className="mt-12">
                        <h3 className="text-xl font-bold text-white mb-4">Reviews</h3>
                        {course.reviews && course.reviews.length > 0 ? (
                            <div className="space-y-4">
                                {course.reviews.map((review: any) => (
                                    <div key={review.id} className="p-4 rounded-lg bg-surface border border-white/5">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-white">{review.user.name}</span>
                                            <span className="text-primary">{'★'.repeat(review.rating)}</span>
                                        </div>
                                        <p className="text-text-secondary text-sm">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-text-secondary">No reviews yet.</p>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 space-y-6">
                        {/* Price / Enroll Card */}
                        {!isEnrolled && (
                            <div className="p-6 rounded-xl bg-surface border border-white/10">
                                <div className="mb-6">
                                    <span className="text-3xl font-bold text-white">
                                        ${discountedPrice !== null ? discountedPrice : course.price}
                                    </span>
                                    {discountedPrice !== null && (
                                        <span className="ml-2 text-lg text-text-secondary line-through">${course.price}</span>
                                    )}
                                </div>

                                <div className="space-y-4 mb-6">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Coupon Code"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            className="bg-black/20"
                                        />
                                        <Button variant="outline" onClick={handleApplyCoupon}>Apply</Button>
                                    </div>
                                    {couponError && <p className="text-xs text-red-500">{couponError}</p>}
                                </div>

                                <Button className="w-full" size="lg" onClick={handleBuy} isLoading={isCheckingOut}>
                                    Enroll Now
                                </Button>
                            </div>
                        )}

                        {/* Course Content / Lessons List */}
                        <div className="rounded-xl bg-surface border border-white/10 overflow-hidden">
                            <div className="p-4 border-b border-white/10 bg-white/5">
                                <h3 className="font-bold text-white">Course Content</h3>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {course.lessons && course.lessons.map((lesson: any, index: number) => (
                                    <button
                                        key={lesson.id}
                                        onClick={() => isEnrolled && setActiveLesson(lesson)}
                                        className={`w-full p-4 text-left flex items-center gap-3 hover:bg-white/5 transition-colors ${activeLesson?.id === lesson.id ? 'bg-primary/10 border-l-2 border-primary' : 'border-l-2 border-transparent'
                                            } ${!isEnrolled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!isEnrolled}
                                    >
                                        <span className="text-text-secondary text-sm w-6">{index + 1}</span>
                                        <div className="flex-grow">
                                            <p className={`text-sm font-medium ${activeLesson?.id === lesson.id ? 'text-primary' : 'text-white'}`}>
                                                {lesson.title}
                                            </p>
                                        </div>
                                        {isEnrolled && (
                                            <svg className="w-4 h-4 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                            </svg>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
