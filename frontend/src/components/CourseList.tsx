"use client";

import { useState } from 'react';
import CourseCard from './CourseCard';
import Input from './Input';

interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    thumbnail: string | null;
    category: string;
    instructor: {
        name: string | null;
    };
}

const CourseList = ({ initialCourses }: { initialCourses: Course[] }) => {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');

    const categories = Array.from(new Set(initialCourses.map(c => c.category)));

    const filteredCourses = initialCourses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(search.toLowerCase()) ||
            course.description.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = category ? course.category === category : true;
        return matchesSearch && matchesCategory;
    });

    return (
        <div>
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="flex-grow">
                    <Input
                        placeholder="Search courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-surface"
                    />
                </div>
                <div className="w-full md:w-48">
                    <select
                        className="w-full px-3 py-2 bg-surface border border-white/10 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
            </div>

            {filteredCourses.length === 0 ? (
                <div className="text-center py-20">
                    <h3 className="text-xl font-bold text-white mb-2">No courses found</h3>
                    <p className="text-text-secondary">Try adjusting your search or filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredCourses.map((course) => (
                        <CourseCard key={course.id} course={course} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseList;
