'use client';

import { useState, FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import type { Product } from '@/lib/db/schema';

interface ProductFormProps {
    product?: Product;
    onSuccess: () => void;
    onCancel?: () => void;
}

const CATEGORIES = ['عصيرات', 'بطاطس', 'بسكويتات'];

export default function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
    const [formData, setFormData] = useState({
        name: product?.name || '',
        category: product?.category || 'عصيرات',
        costPrice: product?.costPrice?.toString() || '',
        sellingPrice: product?.sellingPrice?.toString() || '',
        quantity: product?.quantity?.toString() || '',
        imageUrl: product?.imageUrl || '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const url = product ? '/api/products' : '/api/products';
            const method = product ? 'PUT' : 'POST';

            const body = product
                ? { ...formData, id: product.id }
                : formData;

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (data.success) {
                onSuccess();
                if (!product) {
                    // Reset form if adding new product
                    setFormData({
                        name: '',
                        category: 'عصيرات',
                        costPrice: '',
                        sellingPrice: '',
                        quantity: '',
                        imageUrl: '',
                    });
                }
            } else {
                setError(data.error || 'حدث خطأ');
            }
        } catch (err) {
            setError('فشل في حفظ المنتج');
        } finally {
            setLoading(false);
        }
    };

    const profit = formData.sellingPrice && formData.costPrice
        ? (parseFloat(formData.sellingPrice) - parseFloat(formData.costPrice)).toFixed(2)
        : '0';

    return (
        <form onSubmit={handleSubmit} className="card bg-white">
            <h2 className="text-2xl font-bold mb-6 text-purple-900 flex items-center gap-2">
                {product ? '✏️ تعديل منتج' : '➕ إضافة منتج جديد'}
            </h2>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-gray-700 font-semibold mb-2">اسم المنتج *</label>
                    <input
                        type="text"
                        required
                        className="input"
                        placeholder="مثال: عصير برتقال"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-semibold mb-2">الفئة *</label>
                    <select
                        required
                        className="input"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                        {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-gray-700 font-semibold mb-2">سعر الشراء (₪) *</label>
                    <input
                        type="number"
                        required
                        step="0.01"
                        min="0"
                        className="input"
                        placeholder="0.00"
                        value={formData.costPrice}
                        onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-semibold mb-2">سعر البيع (₪) *</label>
                    <input
                        type="number"
                        required
                        step="0.01"
                        min="0"
                        className="input"
                        placeholder="0.00"
                        value={formData.sellingPrice}
                        onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-semibold mb-2">الكمية *</label>
                    <input
                        type="number"
                        required
                        min="0"
                        className="input"
                        placeholder="0"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-semibold mb-2">الربح لكل وحدة</label>
                    <div className={`input font-bold ${parseFloat(profit) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {profit} ₪
                    </div>
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">رابط الصورة (اختياري)</label>
                <input
                    type="url"
                    className="input"
                    placeholder="https://..."
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                />
            </div>

            <div className="flex gap-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex-1"
                >
                    {loading ? (
                        <div className="spinner mx-auto" style={{ width: '24px', height: '24px' }} />
                    ) : (
                        <>
                            <Save size={20} />
                            <span>{product ? 'حفظ التعديلات' : 'إضافة المنتج'}</span>
                        </>
                    )}
                </button>

                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn bg-gray-200 text-gray-700 hover:bg-gray-300"
                    >
                        <X size={20} />
                        إلغاء
                    </button>
                )}
            </div>
        </form>
    );
}
