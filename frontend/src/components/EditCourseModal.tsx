import { useState, useEffect } from 'react';
import Button from './Button';
import Input from './Input';
import { useAuth } from '@/context/AuthContext';

interface EditCourseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    course: any;
}

export default function EditCourseModal({ isOpen, onClose, onSuccess, course }: EditCourseModalProps) {
    const { token } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        price: '',
        discountPrice: '',
        slug: '',
        thumbnail: '',
    });

    useEffect(() => {
        if (course) {
            setFormData({
                title: course.title || '',
                description: course.description || '',
                category: course.category || '',
                price: course.price?.toString() || '',
                discountPrice: course.discountPrice?.toString() || '',
                slug: course.slug || '',
                thumbnail: course.thumbnail || '',
            });
        }
    }, [course]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses/${course._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...formData,
                    price: Number(formData.price),
                    discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to update course');
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-surface border border-white/10 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold text-white mb-4">Edit Course</h2>

                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors"
                            rows={3}
                            required
                        />
                    </div>

                    <Input
                        label="Category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Price"
                            name="price"
                            type="number"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Discount Price"
                            name="discountPrice"
                            type="number"
                            value={formData.discountPrice}
                            onChange={handleChange}
                        />
                    </div>

                    <Input
                        label="Slug (URL)"
                        name="slug"
                        value={formData.slug}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        label="Thumbnail URL"
                        name="thumbnail"
                        value={formData.thumbnail}
                        onChange={handleChange}
                    />

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={isLoading}>Update Course</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
