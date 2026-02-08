'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, CheckCircle } from 'lucide-react';
import type { Product } from '@/lib/db/schema';
import Cart from '@/components/store/Cart';

const getCategoryEmoji = (category: string) => {
    switch (category) {
        case 'عصيرات': return '🥤';
        case 'بطاطس': return '🍟';
        case 'بسكويتات': return '🍪';
        default: return '📦';
    }
};

interface CartItem extends Product {
    cartQuantity: number;
}

export default function StorePage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCart, setShowCart] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products');
            const data = await response.json();
            if (data.success) {
                // عرض المنتجات المتوفرة فقط
                setProducts(data.products.filter((p: Product) => p.quantity > 0));
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product: Product) => {
        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            if (existingItem.cartQuantity < product.quantity) {
                setCart(cart.map(item =>
                    item.id === product.id
                        ? { ...item, cartQuantity: item.cartQuantity + 1 }
                        : item
                ));
            } else {
                alert('الكمية المطلوبة غير متوفرة في المخزون!');
            }
        } else {
            setCart([...cart, { ...product, cartQuantity: 1 }]);
        }
    };

    const removeFromCart = (productId: number) => {
        setCart(cart.filter(item => item.id !== productId));
    };

    const updateCartQuantity = (productId: number, quantity: number) => {
        const product = products.find(p => p.id === productId);

        if (quantity === 0) {
            removeFromCart(productId);
            return;
        }

        if (product && quantity > product.quantity) {
            alert('الكمية المطلوبة غير متوفرة في المخزون!');
            return;
        }

        setCart(cart.map(item =>
            item.id === productId
                ? { ...item, cartQuantity: quantity }
                : item
        ));
    };

    const handleCheckoutSuccess = () => {
        setCart([]);
        setShowCart(false);
        setShowSuccess(true);
        fetchProducts(); // تحديث المنتجات بعد البيع

        setTimeout(() => setShowSuccess(false), 5000);
    };

    const totalItems = cart.reduce((sum, item) => sum + item.cartQuantity, 0);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-200 to-blue-200">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-100 via-yellow-100 to-green-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl md:text-5xl font-black text-pink-900 flex items-center gap-3">
                        🛍️ متجر يزن
                    </h1>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowCart(true)}
                            className="btn btn-primary relative"
                        >
                            <ShoppingCart size={24} />
                            <span>العربة</span>
                            {totalItems > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                                    {totalItems}
                                </span>
                            )}
                        </button>
                        <Link href="/">
                            <button className="btn btn-secondary">
                                <ArrowRight size={20} />
                                الرئيسية
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Success Message */}
                {showSuccess && (
                    <div className="mb-6 card bg-green-100 border-2 border-green-500 animate-bounce-in">
                        <div className="flex items-center gap-3 text-green-800">
                            <CheckCircle size={32} className="text-green-600" />
                            <div>
                                <h3 className="text-xl font-bold">تم البيع بنجاح! 🎉</h3>
                                <p>شكراً لتسوقك معنا</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Products Grid */}
                {products.length === 0 ? (
                    <div className="card text-center py-12">
                        <div className="text-6xl mb-4">😢</div>
                        <h3 className="text-2xl font-bold text-gray-600 mb-2">لا توجد منتجات متوفرة</h3>
                        <p className="text-gray-500">تحقق مرة أخرى لاحقاً!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="card bg-white hover:scale-105 transition-transform cursor-pointer animate-slide-up"
                            >
                                <div className="text-center">
                                    <div className="text-7xl mb-4">{getCategoryEmoji(product.category)}</div>
                                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h3>
                                    <span className="badge badge-success mb-4">{product.category}</span>

                                    <div className="mb-4">
                                        <div className="text-3xl font-black text-blue-600 mb-1">
                                            {product.sellingPrice.toFixed(2)} ₪
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            متوفر: {product.quantity} قطعة
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => addToCart(product)}
                                        className="btn btn-accent w-full text-lg"
                                    >
                                        <ShoppingCart size={20} />
                                        أضف للعربة
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Cart Modal */}
            {showCart && (
                <Cart
                    items={cart}
                    onClose={() => setShowCart(false)}
                    onUpdateQuantity={updateCartQuantity}
                    onRemove={removeFromCart}
                    onCheckoutSuccess={handleCheckoutSuccess}
                />
            )}
        </div>
    );
}
