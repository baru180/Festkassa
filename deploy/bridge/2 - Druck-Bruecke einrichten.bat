@echo off
chcp 65001 >nul
title Festkassa Druck-Bruecke einrichten
cd /d "%~dp0"
rem Installs the print bridge program (once): runs invisibly, starts with Windows.
rem Connect it in Festkassa: Verwaltung - Drucker - Druck-Bruecken - "Verbinden".
if not defined FESTKASSA_URL set "FESTKASSA_URL=__DEFAULT_URL__"
"%~dp0app\node.exe" "%~dp0app\bridge-setup.js" install
pause
