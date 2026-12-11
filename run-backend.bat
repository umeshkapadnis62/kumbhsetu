@echo off
title KumbhSetu - Backend API Server (Port 5000)
echo ========================================================
echo   Starting KumbhSetu Backend API Server (Port 5000)
echo ========================================================
cd /d "%~dp0backend"

echo.
echo [1/3] Verifying environment configuration...
if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
)

echo [2/3] Ensuring SQLite Database is initialized and seeded...
node node_modules\prisma\build\index.js db push --skip-generate

echo Seeding baseline demonstration records (Admins, Families, Officers)...
node node_modules\tsx\dist\cli.mjs prisma\seed.ts

echo.
echo [3/3] Launching KumbhSetu Backend Server on http://localhost:5000 ...
echo ========================================================
node dist\server.js
pause
