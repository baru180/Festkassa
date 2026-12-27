@echo off
chcp 65001 >nul
title Festkassa Kasse - Einrichten
cd /d "%~dp0"
set "DATA_DIR=%USERPROFILE%\Documents\Festkassa-Daten"
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
set "NODE=%~dp0app\node.exe"
cls
echo ==============================================
echo   FESTKASSA KASSE - EINRICHTEN (einmalig)
echo ==============================================
echo.
set "FK_DEF=__DEFAULT_URL__"
if exist "%DATA_DIR%\kasse-url.txt" set /p FK_DEF=<"%DATA_DIR%\kasse-url.txt"
echo Server-Adresse - vorgeschlagen: %FK_DEF%
echo (Enter = so uebernehmen, sonst neue Adresse eintippen)
echo.
set "FK_URL="
set /p "FK_URL=Server-Adresse: "
if "%FK_URL%"=="" set "FK_URL=%FK_DEF%"
"%NODE%" -e "const fs=require('fs'),p=require('path');const d=process.argv[1];let url=process.env.FK_URL.trim().replace(/\/+$/,'');if(!/^https?:\/\//i.test(url))url='https://'+url;url=url.replace(/^(https?:\/\/)(\d+)\.(\d+)\.(\d+)\.(\d+)\.sslip\.io/i,'$1$2-$3-$4-$5.sslip.io');fs.writeFileSync(p.join(d,'kasse.json'),JSON.stringify({url}));fs.writeFileSync(p.join(d,'kasse-url.txt'),url);if(fs.existsSync(p.join(d,'bridge.json')))fs.unlinkSync(p.join(d,'bridge.json'));console.log('');console.log('Gespeichert: '+url);" "%DATA_DIR%"
set /p FK_URL=<"%DATA_DIR%\kasse-url.txt"
echo.
rem --- print bridge program: runs invisibly, starts with Windows; connected in Festkassa with "Verbinden"
"%NODE%" "%~dp0app\bridge-setup.js" install "%FK_URL%"
echo.
echo Fertig. Jetzt "2 - Kasse starten" doppelklicken.
pause
