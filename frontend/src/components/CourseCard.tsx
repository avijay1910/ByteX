import Link from 'next/link';
import Image from 'next/image';

interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    thumbnail: string | null;
    published?: boolean;
    instructor: {
        name: string | null;
    };
}

const CourseCard = ({ course }: { course: Course }) => {
    return (
        <Link href={`/courses/${course.id}`} className="group block h-full">
            <div className="h-full rounded-2xl bg-surface border border-white/10 overflow-hidden hover:border-primary/50 transition-all hover:shadow-[0_0_20px_rgba(0,243,255,0.1)] flex flex-col">
                <div className="relative h-48 w-full bg-gray-800">
                    {course.thumbnail ? (
                        <Image
                            src={course.thumbnail}
                            alt={course.title}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-text-secondary">
                            <span className="text-4xl font-bold opacity-20">ByteX</span>
                        </div>
                    )}
                    <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                        <span className="bg-black/80 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-primary border border-primary/20">
                            ${course.price}
                        </span>
                        {course.published === false && (
                            <span className="bg-yellow-500/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white border border-yellow-500/20">
                                Draft
                            </span>
                        )}
                    </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {course.title}
                    </h3>
                    <p className="text-text-secondary text-sm line-clamp-3 mb-4 flex-grow">
                        {course.description}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-text-secondary mt-auto pt-4 border-t border-white/5">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                            {course.instructor.name?.[0] || 'I'}
                        </div>
                        <span>{course.instructor.name || 'Instructor'}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default CourseCard;
