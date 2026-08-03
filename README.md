# 💈 نظام كاشير الحلاق - Barber Shop POS System

نظام كاشير متكامل لإدارة محلات الحلاقة مبني بـ Node.js و React و PostgreSQL

## ✨ المميزات

- 🧾 **نظام فواتير متكامل** - إنشاء وطباعة فواتير حرارية 80mm
- 👥 **إدارة العملاء** - تتبع العملاء والزيارات
- ✂️ **إدارة الخدمات** - إضافة وتعديل الخدمات والأسعار
- 🛍️ **إدارة المنتجات** - متابعة المخزون والمبيعات
- ☕ **إدارة المشروبات** - قسم منفصل للمشروبات
- 📊 **تقارير شاملة** - تقارير المبيعات والأرباح
- 💰 **حساب الأرباح** - تقرير تفصيلي للخدمات والمنتجات والمشروبات
- 👨‍💼 **نظام صلاحيات** - Admin و Cashier
- 🎨 **واجهة عربية كاملة** - تصميم نظيف وسهل الاستخدام
- 📱 **متجاوب** - يعمل على كل الأجهزة

## 🛠️ التقنيات المستخدمة

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt

### Frontend
- React
- React Router
- Axios
- Recharts (للرسوم البيانية)
- React Hot Toast

## 📋 المتطلبات

- Node.js (v14 أو أحدث)
- PostgreSQL (v12 أو أحدث)
- npm أو yarn

## 🚀 التثبيت والتشغيل

### 1. استنساخ المشروع

```bash
git clone https://github.com/hazemmontaser31-glitch/halaq.git
cd halaq
```

### 2. تثبيت Backend

```bash
# تثبيت الحزم
npm install

# نسخ ملف البيئة
cp .env.example .env

# تعديل ملف .env بمعلومات قاعدة البيانات
```

### 3. إعداد قاعدة البيانات

```bash
# إنشاء قاعدة البيانات
createdb -U postgres 7alaq_db

# تشغيل الـ migrations
npm run migrate

# إدخال البيانات التجريبية
npm run seed
```

### 4. تشغيل Backend

```bash
npm run dev
# سيعمل على http://localhost:5000
```

### 5. تثبيت وتشغيل Frontend

```bash
cd client
npm install
npm start
# سيعمل على http://localhost:3000
```

## 👤 بيانات الدخول الافتراضية

### Admin
- البريد: `admin@7alaq.com`
- كلمة المرور: `admin123`

### Cashier
- البريد: `cashier@7alaq.com`
- كلمة المرور: `cashier123`

## 📁 هيكل المشروع

```
7alaq/
├── server/                 # Backend
│   ├── config/            # إعدادات قاعدة البيانات
│   ├── controllers/       # Controllers
│   ├── middleware/        # Middleware (Auth)
│   ├── routes/           # API Routes
│   ├── migrations/       # Database Migrations
│   └── server.js         # نقطة البداية
│
├── client/               # Frontend
│   ├── public/
│   └── src/
│       ├── components/   # المكونات المشتركة
│       ├── pages/        # الصفحات
│       ├── context/      # Context API
│       └── utils/        # الأدوات المساعدة
│
└── README.md
```

## 🌐 النشر على Railway

### 1. إنشاء حساب على Railway
زور [railway.app](https://railway.app) وسجل حساب جديد

### 2. إضافة PostgreSQL
- من Dashboard اختر "New Project"
- اختر "Provision PostgreSQL"

### 3. رفع المشروع
- اربط حساب GitHub بـ Railway
- اختر الـ Repository
- أضف متغيرات البيئة من Railway Dashboard

### 4. متغيرات البيئة المطلوبة

```
DB_HOST=<من PostgreSQL على Railway>
DB_PORT=5432
DB_NAME=<من PostgreSQL على Railway>
DB_USER=<من PostgreSQL على Railway>
DB_PASSWORD=<من PostgreSQL على Railway>
PORT=5000
NODE_ENV=production
JWT_SECRET=<سر قوي للـ JWT>
SHOP_NAME=الحلاق
SHOP_PHONE=01234567890
SHOP_ADDRESS=شارع الجلاء، القاهرة، مصر
SHOP_TAX_NUMBER=123456789
```

### 5. تشغيل Migrations على Railway

من Railway CLI:
```bash
railway run npm run migrate
railway run npm run seed
```

## 📱 لقطات الشاشة

### واجهة الكاشير
- نظام POS بسيط وسريع
- tabs للخدمات والمنتجات والمشروبات
- بحث عن العملاء
- طباعة فواتير حرارية

### لوحة التحكم
- إحصائيات المبيعات اليومية والشهرية
- آخر الفواتير
- تنبيهات المخزون المنخفض

### التقارير
- تقرير المبيعات التفصيلي
- تقرير الأرباح (خدمات، منتجات، مشروبات)
- تصدير Excel

## 🤝 المساهمة

المساهمات مرحب بها! يرجى فتح Issue أو Pull Request.

## 📄 الترخيص

هذا المشروع مفتوح المصدر ومتاح للجميع.

## 👨‍💻 المطور

تم التطوير بواسطة [@zo__tech](https://instagram.com/zo__tech)

---

⭐ إذا أعجبك المشروع، لا تنسى تدي Star!
