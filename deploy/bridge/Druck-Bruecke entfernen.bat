@echo off
chcp 65001 >nul
title Festkassa Druck-Bruecke entfernen
cd /d "%~dp0"
"%~dp0app\node.exe" "%~dp0app\bridge-setup.js" remove
pause
