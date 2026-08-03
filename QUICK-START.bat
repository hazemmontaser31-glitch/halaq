@echo off
echo ====================================
echo نظام كاشير الحلاق - تشغيل سريع
echo ====================================
echo.

echo 1. تأكد من تشغيل PostgreSQL أولاً
echo 2. تأكد من إنشاء قاعدة البيانات بالأمر:
echo    psql -U postgres -c "CREATE DATABASE 7alaq_db;"
echo.
echo 3. تأكد من تحديث ملف .env ببيانات قاعدة البيانات الصحيحة
echo.
pause

echo.
echo ===== تشغيل Migrations =====
call npm run migrate
if %errorlevel% neq 0 (
    echo خطأ في تنفيذ Migrations
    pause
    exit /b 1
)

echo.
echo ===== إضافة بيانات تجريبية =====
call npm run seed
if %errorlevel% neq 0 (
    echo خطأ في إضافة البيانات التجريبية
    pause
    exit /b 1
)

echo.
echo ===== تشغيل Backend و Frontend =====
echo.
echo سيتم فتح نافذتين:
echo - النافذة الأولى: Backend (Port 5000)
echo - النافذة الثانية: Frontend (Port 3000)
echo.
pause

start "Backend Server" cmd /k "npm run server"
timeout /t 5 /nobreak >nul
start "Frontend React" cmd /k "cd client && npm start"

echo.
echo ====================================
echo النظام يعمل الآن!
echo ====================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo بيانات الدخول:
echo Admin - Username: admin, Password: admin123
echo Cashier - Username: cashier, Password: cashier123
echo.
echo تصميم بواسطة: @zo__tech
echo ====================================
