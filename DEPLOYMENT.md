# دليل النشر على Cloudflare 🚀

## المتطلبات الأساسية

1. **حساب Cloudflare** (مجاني) - [التسجيل هنا](https://dash.cloudflare.com/sign-up)
2. **وصول إلى Terminal/PowerShell**

---

## الخطوة 1: تسجيل الدخول لـ Wrangler

```bash
npx wrangler login
```

سيفتح المتصفح لتسجيل الدخول لحساب Cloudflare الخاص بك.

---

## الخطوة 2: إنشاء قاعدة البيانات على Cloudflare

```bash
npx wrangler d1 create yazan-store-db
```

ستحصل على معرف قاعدة البيانات كالتالي:

```
✅ Successfully created DB 'yazan-store-db'

[[d1_databases]]
binding = "DB"
database_name = "yazan-store-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

---

## الخطوة 3: تحديث wrangler.toml

انسخ `database_id` من الخطوة السابقة وضعه في ملف `wrangler.toml`:

```toml
name = "yazan-store"
pages_build_output_dir = ".vercel/output/static"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "yazan-store-db"
database_id = "ضع-المعرف-هنا"  # استبدل بالمعرف الحقيقي
```

---

## الخطوة 4: تطبيق Migrations على قاعدة البيانات البعيدة

```bash
npx wrangler d1 migrations apply yazan-store-db --remote
```

---

## الخطوة 5: بناء المشروع

```bash
npm run pages:build
```

---

## الخطوة 6: النشر على Cloudflare Pages

### الطريقة الأولى: باستخدام Wrangler (مباشر)

```bash
npx wrangler pages deploy .vercel/output/static --project-name=yazan-store
```

### الطريقة الثانية: ربط Git (موصى بها للتحديثات المستمرة)

1. ارفع المشروع على GitHub:
```bash
git init
git add .
git commit -m "Initial commit - Yazan Store"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. اذهب إلى [Cloudflare Dashboard](https://dash.cloudflare.com) → **Pages**

3. اضغط **Create a project** → **Connect to Git**

4. اختر المستودع (repository)

5. في إعدادات البناء:
   - **Build command**: `npm run pages:build`
   - **Build output directory**: `.vercel/output/static`

6. في **Environment variables** (اختياري):
   - يمكنك إضافة متغيرات بيئية إذا احتجت

7. اضغط **Save and Deploy**

---

## الخطوة 7: ربط قاعدة البيانات بالمشروع

1. في Cloudflare Dashboard → Pages → اختر مشروعك

2. اذهب إلى **Settings** → **Functions**

3. في **D1 database bindings**، اضغط **Add binding**:
   - **Variable name**: `DB`
   - **D1 database**: اختر `yazan-store-db`

4. احفظ التغييرات

5. عد إلى **Deployments** واضغط **Retry deployment** على آخر نشر

---

## الخطوة 8: إضافة بيانات تجريبية (اختياري)

```bash
npx wrangler d1 execute yazan-store-db --remote --command "
INSERT INTO products (name, category, cost_price, selling_price, quantity, created_at) VALUES 
('عصير برتقال', 'عصيرات', 2.00, 3.50, 20, strftime('%s', 'now')),
('عصير تفاح', 'عصيرات', 2.00, 3.50, 15, strftime('%s', 'now')),
('بطاطس مقلية', 'بطاطس', 3.00, 5.00, 30, strftime('%s', 'now')),
('بطاطس شيبس', 'بطاطس', 1.50, 3.00, 25, strftime('%s', 'now')),
('بسكويت أوريو', 'بسكويتات', 4.00, 6.00, 18, strftime('%s', 'now')),
('بسكويت شوكولاتة', 'بسكويتات', 3.50, 5.50, 22, strftime('%s', 'now'))
"
```

---

## ✅ تم! المتجر الآن على الإنترنت

سيكون عنوان المتجر:
```
https://yazan-store.pages.dev
```

أو يمكنك ربط نطاق مخصص من إعدادات Cloudflare Pages.

---

## الأوامر المفيدة

```bash
# عرض سجلات التطبيق
npx wrangler pages deployment tail

# عرض قائمة المشاريع
npx wrangler pages project list

# حذف مشروع
npx wrangler pages project delete yazan-store

# عرض محتوى قاعدة البيانات
npx wrangler d1 execute yazan-store-db --remote --command "SELECT * FROM products"
```

---

## التحديثات المستقبلية

إذا استخدمت الطريقة الثانية (Git):
1. عدّل الكود
2. اعمل commit و push
3. Cloudflare ستبني وتنشر تلقائياً!

إذا استخدمت الطريقة الأولى:
```bash
npm run pages:build
npx wrangler pages deploy .vercel/output/static --project-name=yazan-store
```

---

## استكشاف الأخطاء

### خطأ: "No binding found for DB"
- تأكد من إضافة D1 binding في إعدادات Functions
- أعد نشر التطبيق بعد إضافة البيندنغ

### خطأ: "Table not found"
- تأكد من تطبيق migrations على قاعدة البيانات البعيدة:
```bash
npx wrangler d1 migrations apply yazan-store-db --remote
```

### خطأ: "Authentication failed"
- سجل دخول مرة أخرى:
```bash
npx wrangler logout
npx wrangler login
```

---

**ملاحظة مهمة:** قاعدة البيانات المحلية (التي أنشأناها محلياً) منفصلة تماماً عن قاعدة البيانات البعيدة. البيانات التي تضيفها محلياً لن تظهر على الإنترنت والعكس صحيح.

✨ حظاً سعيداً بالنشر!
