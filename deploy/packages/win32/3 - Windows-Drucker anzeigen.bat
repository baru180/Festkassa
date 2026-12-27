@echo off
chcp 65001 >nul
title Festkassa - Windows-Drucker
echo Diese Drucker kennt Windows. Den Namen GENAU SO in Festkassa eintragen
echo (Verwaltung - Drucker - Anschluss "Systemdrucker roh (Windows)"):
echo.
powershell -NoProfile -Command "Get-Printer | Select-Object Name, PortName, DriverName | Format-Table -AutoSize"
pause
