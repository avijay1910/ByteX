import CourseList from '@/components/CourseList';

async function getCourses() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/public`, {
            cache: 'no-store',
        });
        if (!res.ok) return [];
        const data = await res.json();
        // Map _id to id for frontend compatibility
        return data.map((course: any) => ({
            ...course,
            id: course._id,
            instructor: course.instructor || { name: null }
        }));
    } catch (error) {
        return [];
    }
}

export default async function CoursesPage() {
    const courses = await getCourses();

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="mb-12 text-center">
                <h1 className="text-4xl font-bold text-white mb-4">Explore Courses</h1>
                <p className="text-text-secondary max-w-2xl mx-auto">
                    Browse our collection of high-quality tech courses and start learning today.
                </p>
            </div>

            <CourseList initialCourses={courses} />
        </div>
    );
}
