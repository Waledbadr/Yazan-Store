import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// جدول المنتجات
export const products = sqliteTable('products', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    category: text('category').notNull(), // عصيرات، بطاطس، بسكويتات
    costPrice: real('cost_price').notNull(),
    sellingPrice: real('selling_price').notNull(),
    quantity: integer('quantity').notNull().default(0),
    imageUrl: text('image_url'),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// جدول المبيعات
export const sales = sqliteTable('sales', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    productId: integer('product_id').notNull().references(() => products.id),
    productName: text('product_name').notNull(), // نحفظ الاسم للتاريخ
    quantity: integer('quantity').notNull(),
    unitPrice: real('unit_price').notNull(),
    totalPrice: real('total_price').notNull(),
    profit: real('profit').notNull(),
    buyerName: text('buyer_name'),
    saleDate: integer('sale_date', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

// جدول سجل المخزون
export const inventoryLogs = sqliteTable('inventory_logs', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    productId: integer('product_id').notNull().references(() => products.id),
    quantityChange: integer('quantity_change').notNull(),
    reason: text('reason').notNull(), // إضافة، بيع، تلف
    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Sale = typeof sales.$inferSelect;
export type NewSale = typeof sales.$inferInsert;
export type InventoryLog = typeof inventoryLogs.$inferSelect;
export type NewInventoryLog = typeof inventoryLogs.$inferInsert;
