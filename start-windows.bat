@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Please install it from https://nodejs.org & pause & exit /b)
node server.js
pause
