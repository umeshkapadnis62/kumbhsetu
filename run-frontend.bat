@echo off
title KumbhSetu - Frontend Application (Port 5173)
echo ========================================================
echo   Starting KumbhSetu Frontend Web Application
echo ========================================================
cd /d "%~dp0frontend"
node node_modules\vite\bin\vite.js
pause
