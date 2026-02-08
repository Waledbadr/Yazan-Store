# 🛍️ متجر يزن - Yazan's Store

متجر إلكتروني تعليمي للأطفال لتعلم أساسيات التجارة الإلكترونية 🎉

## 📦 المزايا

- ✅ إدارة المنتجات (عصيرات 🥤، بطاطس 🍟، بسكويتات 🍪)
- ✅ تتبع الأرباح والخسائر
- ✅ صفحة إدارة شاملة
- ✅ صفحة متجر للبيع
- ✅ قاعدة بيانات Cloudflare D1
- ✅ تصميم طفولي ملون
- ✅ واجهة عربية كاملة RTL

## 🚀 البدء السريع

### التثبيت

```bash
npm install
```

### إعداد قاعدة البيانات المحلية

```bash
# إنشاء قاعدة البيانات (اختياري - تم بالفعل)
npx wrangler d1 create yazan-store-db

# تطبيق الـ Migrations
npx wrangler d1 migrations apply yazan-store-db --local
```

### التشغيل المحلي

**للتطوير المحلي مع قاعدة البيانات:**
```bash
npm run preview
```

سيعمل التطبيق على: `http://localhost:8788`

**للتطوير العادي (بدون قاعدة بيانات):**
```bash
npm run dev
```

ملاحظة: في الوضع العادي `npm run dev`، ستحتاج إلى استخدام `npm run preview` للوصول إلى قاعدة البيانات.

## 📖 دليل الاستخدام

### الصفحة الرئيسية
- اختر بين **المتجر** (للبيع) أو **الإدارة** (لإدارة المنتجات)

### صفحة الإدارة (`/admin`)
1. **لوحة المعلومات**: عرض إحصائيات المبيعات والأرباح
2. **إضافة منتج**: أدخل اسم المنتج، الفئة، الأسعار، والكمية
3. **إدارة المنتجات**: تعديل أو حذف المنتجات الموجودة
4. **عرض الأرباح**: شاهد الربح لكل منتج والإجمالي

### صفحة المتجر (`/store`)
1. تصفح المنتجات المتوفرة
2. أضف المنتجات إلى العربة
3. أدخل اسم المشتري (اختياري)
4. أتمم عملية الشراء

## 🗄️ قاعدة البيانات

يستخدم المشروع Cloudflare D1 مع Drizzle ORM:

### الجداول:
- **products**: معلومات المنتجات (اسم، فئة، أسعار، كمية)
- **sales**: سجل المبيعات مع الأرباح
- **inventory_logs**: سجل التغييرات في المخزون

### إدارة Migrations:

```bash
# إنشاء migration جديد
npx drizzle-kit generate

# تطبيق على قاعدة البيانات المحلية
npx wrangler d1 migrations apply yazan-store-db --local

# تطبيق على قاعدة البيانات البعيدة (الإنتاج)
npx wrangler d1 migrations apply yazan-store-db --remote
```

## 🌐 النشر على Cloudflare Pages

### الخطوة 1: إنشاء قاعدة بيانات على Cloudflare

```bash
# إنشاء قاعدة البيانات
npx wrangler d1 create yazan-store-db
```

سيعطيك معرف قاعدة البيانات. قم بتحديث `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "yazan-store-db"
database_id = "YOUR_DATABASE_ID_HERE"  # ضع المعرف هنا
```

### الخطوة 2: تطبيق Migrations على قاعدة البيانات البعيدة

```bash
npx wrangler d1 migrations apply yazan-store-db --remote
```

### الخطوة 3: النشر

```bash
# بناء المشروع
npm run pages:build

# النشر
npm run deploy
```

أو استخدم Cloudflare Dashboard:
1. اذهب إلى Cloudflare Dashboard
2. Pages → Create a project
3. Connect to Git أو Upload manually
4. في Settings → Functions، أضف D1 binding:
   - Variable name: `DB`
   - D1 database: `yazan-store-db`

## 🎨 التخصيص

### الألوان والتصميم
يمكنك تخصيص الألوان في `app/globals.css`:

```css
:root {
  --primary: #4facfe;      /* اللون الأساسي */
  --secondary: #43e97b;    /* اللون الثانوي */
  --accent: #fa709a;       /* لون التمييز */
  /* ... المزيد */
}
```

### الفئات
لإضافة فئات جديدة، عدل `components/admin/ProductForm.tsx`:

```typescript
const CATEGORIES = ['عصيرات', 'بطاطس', 'بسكويتات', 'فئة جديدة'];
```

## 📝 البنية

```
yazan-store/
├── app/                    # Next.js App Router
│   ├── admin/             # صفحة الإدارة
│   ├── store/             # صفحة المتجر
│   ├── api/               # API Routes
│   └── globals.css        # الأنماط العامة
├── components/            # المكونات القابلة لإعادة الاستخدام
│   ├── admin/             # مكونات الإدارة
│   └── store/             # مكونات المتجر
├── lib/
│   └── db/                # إعدادات قاعدة البيانات
│       ├── schema.ts      # Drizzle schema
│       └── index.ts       # DB instance
├── migrations/            # SQL migrations
└── wrangler.toml          # إعدادات Cloudflare
```

## 🛠️ التقنيات المستخدمة

- **Next.js 15** - إطار عمل React
- **TypeScript** - للسلامة من الأخطاء
- **Tailwind CSS** - للتنسيق
- **Cloudflare D1** - قاعدة بيانات SQLite
- **Drizzle ORM** - للتعامل مع قاعدة البيانات
- **Cloudflare Pages** - للاستضافة

## 📚 موارد مفيدة

- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [Next.js Docs](https://nextjs.org/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team/)

## 💡 نصائح

1. **للتطوير المحلي**: استخدم `npm run preview` لتجربة كامل الوظائف
2. **الأرباح**: يتم حساب الربح تلقائياً = سعر البيع - سعر الشراء
3. **المخزون**: يتم تحديث المخزون تلقائياً بعد كل عملية بيع
4. **النسخ الاحتياطي**: يمكنك تصدير قاعدة البيانات باستخدام Wrangler

---

صُنع بحب ❤️ لتعليم يزن التجارة الإلكترونية 🎓
