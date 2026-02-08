# متجر يزن - دليل الاستخدام السريع 🛍️

## البدء السريع ⚡

### الطريقة الأسهل - للتطوير المحلي:

1. **تطبيق قاعدة البيانات** (مرة واحدة فقط):
```bash
npx wrangler d1 migrations apply yazan-store-db --local
```

2. **تشغيل التطبيق**:

**الخيار الأول - باستخدام Wrangler Preview (موصى به):**
```bash
npm run preview
```
ثم افتح: http://localhost:8788

**الخيار الثاني - Next.js Dev (أسرع ولكن بدون قاعدة بيانات):**
```bash
npm run dev
```
ثم افتح: http://localhost:3000
ملاحظة: في هذا الوضع، ستحتاج API routes للوصول لقاعدة البيانات. استخدم الخيار الأول للوصول الكامل.

## إضافة بيانات تجريبية 🎯

يمكنك إضافة بعض المنتجات للبدء:

```sql
-- في وحدة التحكم Wrangler D1:
npx wrangler d1 execute yazan-store-db --local --command "
INSERT INTO products (name, category, cost_price, selling_price, quantity, created_at) VALUES 
('عصير برتقال', 'عصيرات', 2.00, 3.50, 20, strftime('%s', 'now')),
('عصير تفاح', 'عصيرات', 2.00, 3.50, 15, strftime('%s', 'now')),
('بطاطس مقلية', 'بطاطس', 3.00, 5.00, 30, strftime('%s', 'now')),
('بطاطس شيبس', 'بطاطس', 1.50, 3.00, 25, strftime('%s', 'now')),
('بسكويت أوريو', 'بسكويتات', 4.00, 6.00, 18, strftime('%s', 'now')),
('بسكويت شوكولاتة', 'بسكويتات', 3.50, 5.50, 22, strftime('%s', 'now'))
"
```

## النشر على الإنترنت 🌐

### الخطوة 1: تسجيل الدخول لـ Cloudflare

```bash
npx wrangler login
```

### الخطوة 2: إنشاء قاعدة البيانات البعيدة

```bash
npx wrangler d1 create yazan-store-db
```

سيعطيك معرف قاعدة البيانات. انسخه وضعه في `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "yazan-store-db"
database_id = "المعرف-هنا"  # استبدل بالمعرف الحقيقي
```

### الخطوة 3: تطبيق Migrations

```bash
npx wrangler d1 migrations apply yazan-store-db --remote
```

### الخطوة 4:النشر

```bash
npm run pages:build
npm run deploy
```

أو يمكنك الربط مع Git:
1. ارفع الكود على GitHub
2. اذهب لـ Cloudflare Dashboard → Pages
3. Connect to Git → اختر المشروع
4. في Settings → Functions → D1 Bindings:
   - Variable name: `DB`
   - Dataset: `yazan-store-db`

## استكشاف الأخطاء 🔧

### خطأ: "Cannot find module 'drizzle-orm'"
```bash
npm install
```

### خطأ: "Database yazan-store-db not found"
```bash
npx wrangler d1 migrations apply yazan-store-db --local
```

### خطأ: "Port 3000 already in use"
```bash
# أوقف العملية القديمة أو استخدم منفذ آخر:
PORT=3001 npm run dev
```

## هيكل التطبيق 📁

```
📁 app/
  ├── 📁 admin/          → صفحة الإدارة (/admin)
  ├── 📁 store/          → صفحة المتجر (/store)
  ├── 📁 api/            → API Routes
  └── page.tsx           → الصفحة الرئيسية (/)

📁 components/
  ├── admin/             → ProductForm, ProductList
  └── store/             → Cart

📁 lib/db/
  ├── schema.ts          → جداول قاعدة البيانات
  └── index.ts           → اتصال قاعدة البيانات

📁 migrations/           → SQL migrations
```

## نصائح مهمة 💡

1. **استخدم `/admin` لإدارة المتجر** - إضافة/تعديل/حذف المنتجات
2. **استخدم `/store` للبيع** - إضافة للعربة وإتمام الشراء 
3. **الأرباح تُحسب تلقائياً** - الربح = سعر البيع - سعر الشراء
4. **المخزون يتحدث تلقائياً** - بعد كل عملية بيع
5. **للنشر السريع** - استخدم Cloudflare Pages مع Git

---

صُنع بحب ❤️ لتعليم التجارة الإلكترونية 🎓
