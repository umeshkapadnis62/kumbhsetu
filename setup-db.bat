@echo off
title KumbhSetu - Database Setup
echo ========================================================
echo   KumbhSetu - Synchronizing Database & Demo Data
echo ========================================================
cd /d "%~dp0backend"

echo [1/2] Synchronizing SQLite Database Schema...
node node_modules\prisma\build\index.js db push

echo.
echo [2/2] Seeding Demonstration Records (Nashik-Trimbakeshwar)...
node node_modules\tsx\dist\cli.mjs prisma\seed.ts

echo.
echo ========================================================
echo   Database setup completed successfully!
echo ========================================================
pause
