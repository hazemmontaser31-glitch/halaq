@echo off
git add client/src/utils/api.js
git commit -m "Fix API URL for production deployment"
git push origin main
echo.
echo Done! Railway will auto-deploy now.
pause
