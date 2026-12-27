@echo off
chcp 65001 >nul
title Festkassa Kasse
cd /d "%~dp0"
set "DATA_DIR=%USERPROFILE%\Documents\Festkassa-Daten"
if not exist "%DATA_DIR%\kasse-url.txt" (
  echo Bitte zuerst "1 - Einrichten.bat" ausfuehren.
  pause
  exit /b
)
set /p FK_URL=<"%DATA_DIR%\kasse-url.txt"

rem --- print bridge program (invisible, set up by "1 - Einrichten"); starts only once
set "FK_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Festkassa Druck-Bruecke.vbs"
if exist "%FK_VBS%" start "" wscript.exe "%FK_VBS%"

rem --- browser: Microsoft Edge as a full-screen app window with its own profile
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" (
  start "" "%FK_URL%"
  exit /b
)
start "" "%EDGE%" --app="%FK_URL%" --start-fullscreen --user-data-dir="%DATA_DIR%\edge-kasse" --no-first-run --disable-features=Translate --kiosk-printing
