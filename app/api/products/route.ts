import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { products, inventoryLogs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const runtime = 'edge';

// GET - جلب جميع المنتجات
export async function GET(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const allProducts = await db.select().from(products).all();

        return NextResponse.json({ success: true, products: allProducts });
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في جلب المنتجات' },
            { status: 500 }
        );
    }
}

// POST - إضافة منتج جديد
export async function POST(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const body = await request.json();

        const { name, category, costPrice, sellingPrice, quantity, imageUrl } = body;

        // التحقق من البيانات
        if (!name || !category || costPrice === undefined || sellingPrice === undefined || quantity === undefined) {
            return NextResponse.json(
                { success: false, error: 'جميع الحقول مطلوبة' },
                { status: 400 }
            );
        }

        // إضافة المنتج
        const result = await db.insert(products).values({
            name,
            category,
            costPrice: parseFloat(costPrice),
            sellingPrice: parseFloat(sellingPrice),
            quantity: parseInt(quantity),
            imageUrl: imageUrl || null,
            createdAt: new Date(),
        }).returning();

        // تسجيل في سجل المخزون
        if (quantity > 0) {
            await db.insert(inventoryLogs).values({
                productId: result[0].id,
                quantityChange: parseInt(quantity),
                reason: 'إضافة',
                notes: 'منتج جديد',
                createdAt: new Date(),
            });
        }

        return NextResponse.json({ success: true, product: result[0] });
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في إضافة المنتج' },
            { status: 500 }
        );
    }
}

// PUT - تعديل منتج
export async function PUT(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const body = await request.json();

        const { id, name, category, costPrice, sellingPrice, quantity, imageUrl } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'معرف المنتج مطلوب' },
                { status: 400 }
            );
        }

        // جلب المنتج القديم لحساب التغيير في الكمية
        const oldProduct = await db.select().from(products).where(eq(products.id, id)).get();

        if (!oldProduct) {
            return NextResponse.json(
                { success: false, error: 'المنتج غير موجود' },
                { status: 404 }
            );
        }

        // تحديث المنتج
        const result = await db.update(products)
            .set({
                name,
                category,
                costPrice: parseFloat(costPrice),
                sellingPrice: parseFloat(sellingPrice),
                quantity: parseInt(quantity),
                imageUrl: imageUrl || null,
            })
            .where(eq(products.id, id))
            .returning();

        // تسجيل التغيير في المخزون إذا تغيرت الكمية
        const quantityChange = parseInt(quantity) - oldProduct.quantity;
        if (quantityChange !== 0) {
            await db.insert(inventoryLogs).values({
                productId: id,
                quantityChange,
                reason: 'تعديل',
                notes: 'تعديل كمية المنتج',
                createdAt: new Date(),
            });
        }

        return NextResponse.json({ success: true, product: result[0] });
    } catch (error) {
        console.error('Error updating product:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في تعديل المنتج' },
            { status: 500 }
        );
    }
}

// DELETE - حذف منتج
export async function DELETE(request: NextRequest) {
    try {
        const db = getDb((request as any).env.DB);
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'معرف المنتج مطلوب' },
                { status: 400 }
            );
        }

        await db.delete(products).where(eq(products.id, parseInt(id)));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json(
            { success: false, error: 'فشل في حذف المنتج' },
            { status: 500 }
        );
    }
}
