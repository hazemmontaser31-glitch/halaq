@echo off
echo ====================================
echo إنشاء قاعدة بيانات 7alaq_db
echo ====================================
echo.
echo سيتم محاولة إنشاء قاعدة البيانات...
echo (قد يطلب منك كلمة مرور PostgreSQL)
echo.

psql -U postgres -c "CREATE DATABASE 7alaq_db;"

if %errorlevel% equ 0 (
    echo.
    echo ✅ تم إنشاء قاعدة البيانات بنجاح!
    echo.
) else (
    echo.
    echo ⚠️ قد تكون قاعدة البيانات موجودة بالفعل أو هناك خطأ
    echo.
)

pause
