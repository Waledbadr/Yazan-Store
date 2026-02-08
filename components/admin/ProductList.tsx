'use client';

import { useState, useEffect } from 'react';
import { Edit, Trash2, Package } from 'lucide-react';
import type { Product } from '@/lib/db/schema';
import ProductForm from './ProductForm';

interface ProductListProps {
    onUpdate: () => void;
}

const getCategoryEmoji = (category: string) => {
    switch (category) {
        case 'عصيرات': return '🥤';
        case 'بطاطس': return '🍟';
        case 'بسكويتات': return '🍪';
        default: return '📦';
    }
};

export default function ProductList({ onUpdate }: ProductListProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products');
            const data = await response.json();
            if (data.success) {
                setProducts(data.products);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;

        try {
            const response = await fetch(`/api/products?id=${id}`, {
                method: 'DELETE',
            });

            const data = await response.json();
            if (data.success) {
                fetchProducts();
                onUpdate();
            }
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    };

    const handleEditSuccess = () => {
        setEditingProduct(null);
        fetchProducts();
        onUpdate();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="spinner" />
            </div>
        );
    }

    if (editingProduct) {
        return (
            <ProductForm
                product={editingProduct}
                onSuccess={handleEditSuccess}
                onCancel={() => setEditingProduct(null)}
            />
        );
    }

    if (products.length === 0) {
        return (
            <div className="card text-center py-12">
                <Package size={64} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-2xl font-bold text-gray-600 mb-2">لا توجد منتجات</h3>
                <p className="text-gray-500">ابدأ بإضافة منتجك الأول!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-3xl font-bold text-purple-900 mb-6">📦 قائمة المنتجات</h2>

            <div className="grid gap-4">
                {products.map((product) => {
                    const profit = product.sellingPrice - product.costPrice;
                    const profitPercentage = ((profit / product.costPrice) * 100).toFixed(0);

                    return (
                        <div
                            key={product.id}
                            className="card bg-white hover:shadow-xl transition-all"
                        >
                            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                                {/* Product Icon */}
                                <div className="text-6xl">{getCategoryEmoji(product.category)}</div>

                                {/* Product Info */}
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{product.name}</h3>
                                    <span className="badge badge-success mb-3">{product.category}</span>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-500">سعر الشراء</p>
                                            <p className="font-bold text-lg">{product.costPrice.toFixed(2)} ₪</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">سعر البيع</p>
                                            <p className="font-bold text-lg text-blue-600">{product.sellingPrice.toFixed(2)} ₪</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">الربح</p>
                                            <p className="font-bold text-lg text-green-600">
                                                {profit.toFixed(2)} ₪ ({profitPercentage}%)
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">الكمية</p>
                                            <p className={`font-bold text-lg ${product.quantity === 0 ? 'text-red-600' :
                                                    product.quantity < 5 ? 'text-orange-600' :
                                                        'text-green-600'
                                                }`}>
                                                {product.quantity}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setEditingProduct(product)}
                                        className="btn bg-blue-500 text-white hover:bg-blue-600"
                                    >
                                        <Edit size={20} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id, product.name)}
                                        className="btn btn-danger"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
