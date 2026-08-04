@echo off
echo Resetting local database...
node server/migrations/reset-sales.js
pause
