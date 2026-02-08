'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Package, DollarSign, TrendingUp, AlertTriangle, Plus } from 'lucide-react';
import ProductForm from '@/components/admin/ProductForm';
import ProductList from '@/components/admin/ProductList';

interface Stats {
    totalProducts: number;
    totalSales: number;
    totalRevenue: number;
    totalProfit: number;
    totalCost: number;
    totalInventoryValue: number;
    lowStockCount: number;
}

export default function AdminPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, [refreshKey]);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/stats');
            const data = await response.json();
            if (data.success) {
                setStats(data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProductAdded = () => {
        setShowForm(false);
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-4 md:p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-4xl md:text-5xl font-black text-purple-900 flex items-center gap-3">
                        📊 لوحة الإدارة
                    </h1>
                    <Link href="/">
                        <button className="btn btn-secondary">
                            <ArrowRight size={20} />
                            الرئيسية
                        </button>
                    </Link>
                </div>

                {/* Stats Cards */}
                {!loading && stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <div className="card bg-gradient-to-br from-blue-400 to-blue-600 text-white animate-slide-up">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-blue-100 mb-1">إجمالي المنتجات</p>
                                    <h3 className="text-3xl font-bold">{stats.totalProducts}</h3>
                                </div>
                                <Package className="opacity-50" size={40} />
                            </div>
                        </div>

                        <div className="card bg-gradient-to-br from-green-400 to-green-600 text-white animate-slide-up" style={{ animationDelay: '0.1s' }}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-green-100 mb-1">إجمالي الأرباح</p>
                                    <h3 className="text-3xl font-bold">{stats.totalProfit.toFixed(2)} ₪</h3>
                                </div>
                                <TrendingUp className="opacity-50" size={40} />
                            </div>
                        </div>

                        <div className="card bg-gradient-to-br from-purple-400 to-purple-600 text-white animate-slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-purple-100 mb-1">إجمالي المبيعات</p>
                                    <h3 className="text-3xl font-bold">{stats.totalRevenue.toFixed(2)} ₪</h3>
                                </div>
                                <DollarSign className="opacity-50" size={40} />
                            </div>
                        </div>

                        <div className="card bg-gradient-to-br from-orange-400 to-orange-600 text-white animate-slide-up" style={{ animationDelay: '0.3s' }}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-orange-100 mb-1">تنبيهات المخزون</p>
                                    <h3 className="text-3xl font-bold">{stats.lowStockCount}</h3>
                                </div>
                                <AlertTriangle className="opacity-50" size={40} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Add Product Button */}
                <div className="mb-8">
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="btn btn-primary text-lg shadow-lg"
                    >
                        <Plus size={24} />
                        {showForm ? 'إخفاء النموذج' : 'إضافة منتج جديد'}
                    </button>
                </div>

                {/* Product Form */}
                {showForm && (
                    <div className="mb-8 animate-slide-up">
                        <ProductForm onSuccess={handleProductAdded} />
                    </div>
                )}

                {/* Products List */}
                <ProductList key={refreshKey} onUpdate={() => setRefreshKey(prev => prev + 1)} />
            </div>
        </div>
    );
}
