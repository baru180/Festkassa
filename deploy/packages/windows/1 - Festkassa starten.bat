@echo off
chcp 65001 >nul
title Festkassa - Fenster offen lassen!
cd /d "%~dp0"
set "PORT=8080"
set "DATA_DIR=%USERPROFILE%\Documents\Festkassa-Daten"
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
cls
echo ==============================================
echo   FESTKASSA  -  dieses Fenster offen lassen!
echo   (Fenster schliessen = Kassa beenden)
echo ==============================================
echo.
echo Daten: %DATA_DIR%
echo Fragt Windows nach der Firewall: "Zugriff zulassen" (Private Netzwerke),
echo damit Tablets und Handys im WLAN die Kassa erreichen.
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:%PORT%"
"%~dp0app\node.exe" "%~dp0app\server.js"
echo.
echo Festkassa wurde beendet.
pause
