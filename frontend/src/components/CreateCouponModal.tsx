import { useState } from 'react';
import Button from './Button';
import Input from './Input';
import { useAuth } from '@/context/AuthContext';

interface CreateCouponModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreateCouponModal({ isOpen, onClose, onSuccess }: CreateCouponModalProps) {
    const { token } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        code: '',
        discountType: 'PERCENTAGE',
        value: '',
        expiry: '',
        usageLimit: '',
    });

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/admin/coupons`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...formData,
                    value: Number(formData.value),
                    usageLimit: Number(formData.usageLimit),
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to create coupon');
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
            <div className="bg-surface border border-white/10 rounded-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold text-white mb-4">Create New Coupon</h2>

                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Coupon Code"
                        name="code"
                        value={formData.code}
                        onChange={handleChange}
                        required
                        placeholder="e.g. WELCOME50"
                    />

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Discount Type</label>
                        <select
                            name="discountType"
                            value={formData.discountType}
                            onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors"
                        >
                            <option value="PERCENTAGE">Percentage (%)</option>
                            <option value="FLAT">Flat Amount (₹)</option>
                        </select>
                    </div>

                    <Input
                        label="Value"
                        name="value"
                        type="number"
                        value={formData.value}
                        onChange={handleChange}
                        required
                        placeholder="e.g. 10 or 500"
                    />

                    <Input
                        label="Expiry Date"
                        name="expiry"
                        type="date"
                        value={formData.expiry}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        label="Usage Limit"
                        name="usageLimit"
                        type="number"
                        value={formData.usageLimit}
                        onChange={handleChange}
                        required
                        placeholder="e.g. 100"
                    />

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={isLoading}>Create Coupon</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
