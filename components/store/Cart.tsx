'use client';

import { useState } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/db/schema';

interface CartItem extends Product {
    cartQuantity: number;
}

interface CartProps {
    items: CartItem[];
    onClose: () => void;
    onUpdateQuantity: (productId: number, quantity: number) => void;
    onRemove: (productId: number) => void;
    onCheckoutSuccess: () => void;
}

const getCategoryEmoji = (category: string) => {
    switch (category) {
        case 'عصيرات': return '🥤';
        case 'بطاطس': return '🍟';
        case 'بسكويتات': return '🍪';
        default: return '📦';
    }
};

export default function Cart({ items, onClose, onUpdateQuantity, onRemove, onCheckoutSuccess }: CartProps) {
    const [buyerName, setBuyerName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const total = items.reduce((sum, item) => sum + (item.sellingPrice * item.cartQuantity), 0);

    const handleCheckout = async () => {
        if (items.length === 0) return;

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/sales', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: items.map(item => ({
                        productId: item.id,
                        quantity: item.cartQuantity,
                    })),
                    buyerName: buyerName || 'عميل',
                }),
            });

            const data = await response.json();

            if (data.success) {
                onCheckoutSuccess();
            } else {
                setError(data.error || 'فشل في إتمام العملية');
            }
        } catch (err) {
            setError('حدث خطأ في الاتصال');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-slide-up">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black flex items-center gap-2">
                            <ShoppingBag size={32} />
                            عربة التسوق
                        </h2>
                        <button
                            onClick={onClose}
                            className="btn bg-white/20 hover:bg-white/30 text-white border-0"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                            {error}
                        </div>
                    )}

                    {items.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">🛒</div>
                            <h3 className="text-2xl font-bold text-gray-600 mb-2">العربة فارغة</h3>
                            <p className="text-gray-500">أضف بعض المنتجات لتبدأ!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((item) => (
                                <div
                                    key={item.id}
                                    className="card bg-gray-50 border-2 border-gray-200"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="text-5xl">{getCategoryEmoji(item.category)}</div>

                                        <div className="flex-1">
                                            <h4 className="text-xl font-bold text-gray-800">{item.name}</h4>
                                            <p className="text-lg text-blue-600 font-semibold">
                                                {item.sellingPrice.toFixed(2)} ₪
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => onUpdateQuantity(item.id, item.cartQuantity - 1)}
                                                className="btn bg-gray-300 hover:bg-gray-400 text-gray-800 w-10 h-10 p-0"
                                            >
                                                <Minus size={18} />
                                            </button>
                                            <span className="text-2xl font-bold w-12 text-center">
                                                {item.cartQuantity}
                                            </span>
                                            <button
                                                onClick={() => onUpdateQuantity(item.id, item.cartQuantity + 1)}
                                                className="btn bg-gray-300 hover:bg-gray-400 text-gray-800 w-10 h-10 p-0"
                                            >
                                                <Plus size={18} />
                                            </button>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-sm text-gray-600 mb-1">الإجمالي</p>
                                            <p className="text-2xl font-black text-purple-600">
                                                {(item.sellingPrice * item.cartQuantity).toFixed(2)} ₪
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => onRemove(item.id)}
                                            className="btn btn-danger w-10 h-10 p-0"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Buyer Name */}
                            <div className="mt-6">
                                <label className="block text-gray-700 font-semibold mb-2">
                                    اسم المشتري (اختياري)
                                </label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="أدخل اسم المشتري..."
                                    value={buyerName}
                                    onChange={(e) => setBuyerName(e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="border-t-4 border-gray-200 p-6 bg-gray-50">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-2xl font-bold text-gray-700">المجموع الكلي:</span>
                            <span className="text-4xl font-black text-green-600">
                                {total.toFixed(2)} ₪
                            </span>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={loading}
                            className="btn btn-primary w-full text-xl py-4"
                        >
                            {loading ? (
                                <div className="spinner mx-auto" style={{ width: '28px', height: '28px' }} />
                            ) : (
                                <>
                                    <ShoppingBag size={24} />
                                    <span>إتمام الشراء 🎉</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
