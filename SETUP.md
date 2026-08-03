# 🪒 دليل التثبيت والتشغيل - نظام كاشير الحلاق

## المتطلبات الأساسية

قبل البدء، تأكد من تثبيت:
- Node.js (v16 أو أحدث)
- PostgreSQL (v13 أو أحدث)
- npm أو yarn

## خطوات التثبيت

### 1️⃣ إعداد قاعدة البيانات

```bash
# تشغيل PostgreSQL وإنشاء قاعدة البيانات
psql -U postgres

# داخل PostgreSQL shell:
CREATE DATABASE 7alaq_db;
\q
```

### 2️⃣ إعداد الـ Backend

```bash
# تثبيت الـ dependencies
npm install

# نسخ ملف الإعدادات (إذا لم يكن موجوداً)
copy .env.example .env

# تعديل ملف .env بمعلومات قاعدة البيانات الخاصة بك
# افتح الملف وغير كلمة المرور لـ PostgreSQL

# تشغيل Migrations لإنشاء الجداول
npm run migrate

# إضافة بيانات تجريبية (اختياري)
npm run seed
```

### 3️⃣ إعداد الـ Frontend

```bash
# الانتقال لمجلد الـ Client
cd client

# تثبيت الـ dependencies
npm install

# العودة للمجلد الرئيسي
cd ..
```

### 4️⃣ تشغيل المشروع

```bash
# تشغيل Backend و Frontend معاً
npm run dev

# أو تشغيلهم بشكل منفصل:
# Backend فقط:
npm run server

# Frontend فقط (في terminal آخر):
cd client
npm start
```

## 🌐 الوصول للنظام

بعد التشغيل بنجاح:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## 👥 بيانات الدخول الافتراضية

### حساب المدير (Admin)
- **Username:** `admin`
- **Password:** `admin123`

### حساب الكاشير (Cashier)
- **Username:** `cashier`
- **Password:** `cashier123`

## 📋 الميزات المتاحة

### للكاشير:
✅ إنشاء فواتير جديدة
✅ اختيار الخدمات والمنتجات
✅ البحث عن العملاء وإضافتهم
✅ حساب نقاط الولاء
✅ تطبيق الخصومات
✅ طباعة فواتير حرارية 80mm

### للأدمن:
📊 لوحة تحكم مع إحصائيات
📈 تقارير المبيعات التفصيلية
👥 إدارة العملاء
💼 إدارة الخدمات والمنتجات
🧾 عرض جميع الفواتير
📉 تقارير الأرباح

## 🔧 حل المشاكل الشائعة

### مشكلة: لا يمكن الاتصال بقاعدة البيانات
**الحل:**
- تأكد من تشغيل PostgreSQL
- تحقق من صحة بيانات الاتصال في ملف `.env`
- تأكد من إنشاء قاعدة البيانات `7alaq_db`

### مشكلة: خطأ في تشغيل Migrations
**الحل:**
```bash
# حذف الجداول وإعادة إنشائها
psql -U postgres -d 7alaq_db
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
\q

# ثم تشغيل Migrations مرة أخرى
npm run migrate
```

### مشكلة: Port 5000 أو 3000 مستخدم
**الحل:**
- غير الـ PORT في ملف `.env` للـ Backend
- غير port الـ React في `client/package.json`

## 🆘 الدعم

للمساعدة أو الاستفسارات:
- Instagram: [@zo__tech](https://instagram.com/zo__tech)

## 📄 الترخيص

MIT License - مجاني للاستخدام الشخصي والتجاري
