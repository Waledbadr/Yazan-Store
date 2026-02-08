import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { products, sales } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

export const runtime = 'edge';

// GET - جلب الإحصائيات العامة
export async function GET(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);

        // عدد المنتجات
        const allProducts = await db.select().from(products).all();
        const totalProducts = allProducts.length;
        const totalInventoryValue = allProducts.reduce(
            (sum, p) => sum + (p.costPrice * p.quantity),
            0
        );

        // المبيعات
        const allSales = await db.select().from(sales).all();
        const totalSales = allSales.length;
        const totalRevenue = allSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
        const totalProfit = allSales.reduce((sum, sale) => sum + sale.profit, 0);
        const totalCost = totalRevenue - totalProfit;

        // منتجات منخفضة المخزون
        const lowStockProducts = allProducts.filter(p => p.quantity < 5);

        return NextResponse.json({
            success: true,
            stats: {
                totalProducts,
                totalSales,
                totalRevenue,
                totalProfit,
                totalCost,
                totalInventoryValue,
                lowStockCount: lowStockProducts.length,
                lowStockProducts,
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في جلب الإحصائيات' },
            { status: 500 }
        );
    }
}
