import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { sales, products, inventoryLogs } from '@/lib/db/schema';
import { eq, desc, sum, sql } from 'drizzle-orm';

export const runtime = 'edge';

// GET - جلب سجل المبيعات أو إحصائيات
export async function GET(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');

        if (type === 'stats') {
            // إحصائيات المبيعات
            const allSales = await db.select().from(sales).all();
            const totalSales = allSales.length;
            const totalRevenue = allSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
            const totalProfit = allSales.reduce((sum, sale) => sum + sale.profit, 0);

            return NextResponse.json({
                success: true,
                stats: {
                    totalSales,
                    totalRevenue,
                    totalProfit,
                }
            });
        }

        // سجل المبيعات
        const allSales = await db.select().from(sales).orderBy(desc(sales.saleDate)).all();

        return NextResponse.json({ success: true, sales: allSales });
    } catch (error) {
        console.error('Error fetching sales:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في جلب المبيعات' },
            { status: 500 }
        );
    }
}

// POST - تسجيل عملية بيع جديدة
export async function POST(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const body = await request.json();

        const { items, buyerName } = body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { success: false, error: 'لا توجد منتجات للبيع' },
                { status: 400 }
            );
        }

        const salesResults = [];

        for (const item of items) {
            const { productId, quantity } = item;

            // جلب معلومات المنتج
            const product = await db.select().from(products).where(eq(products.id, productId)).get();

            if (!product) {
                return NextResponse.json(
                    { success: false, error: `المنتج غير موجود: ${productId}` },
                    { status: 404 }
                );
            }

            // التحقق من المخزون
            if (product.quantity < quantity) {
                return NextResponse.json(
                    { success: false, error: `كمية غير كافية للمنتج: ${product.name}` },
                    { status: 400 }
                );
            }

            const totalPrice = product.sellingPrice * quantity;
            const profit = (product.sellingPrice - product.costPrice) * quantity;

            // تسجيل البيع
            const saleResult = await db.insert(sales).values({
                productId: product.id,
                productName: product.name,
                quantity,
                unitPrice: product.sellingPrice,
                totalPrice,
                profit,
                buyerName: buyerName || null,
                saleDate: new Date(),
            }).returning();

            // تحديث المخزون
            await db.update(products)
                .set({ quantity: product.quantity - quantity })
                .where(eq(products.id, product.id));

            // تسجيل في سجل المخزون
            await db.insert(inventoryLogs).values({
                productId: product.id,
                quantityChange: -quantity,
                reason: 'بيع',
                notes: buyerName ? `بيع إلى ${buyerName}` : 'بيع',
                createdAt: new Date(),
            });

            salesResults.push(saleResult[0]);
        }

        return NextResponse.json({ success: true, sales: salesResults });
    } catch (error) {
        console.error('Error creating sale:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في تسجيل البيع' },
            { status: 500 }
        );
    }
}
