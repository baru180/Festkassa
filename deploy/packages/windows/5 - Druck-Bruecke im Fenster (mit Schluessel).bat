@echo off
chcp 65001 >nul
title Festkassa Druck-Bruecke - Fenster offen lassen!
cd /d "%~dp0"
rem Manual print bridge in a window, with a bridge key. Easier: "2 - Druck-Bruecke einrichten" (background + button).
set "DATA_DIR=%USERPROFILE%\Documents\Festkassa-Daten"
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
set "CFG=%DATA_DIR%\bridge.json"
set "NODE=%~dp0app\node.exe"
cls
echo ==============================================
echo   FESTKASSA DRUCK-BRUECKE (manuell, mit Schluessel)
echo   Fenster offen lassen, solange gedruckt wird.
echo ==============================================
echo.
if not exist "%CFG%" goto ask
"%NODE%" -e "try{console.log('Gespeichert: '+JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).url)}catch(e){}" "%CFG%"
set "A="
set /p "A=Enter = so starten   /   n = neu eingeben: "
if /i "%A%"=="n" goto ask
goto run

:ask
echo.
echo Beides steht in Festkassa unter Verwaltung - Drucker - Druck-Bruecken - "Manuell mit Schluessel".
set "FK_URL="
set "FK_KEY="
set /p "FK_URL=Server-Adresse: "
set /p "FK_KEY=Bruecken-Schluessel: "
if "%FK_URL%"=="" goto ask
if "%FK_KEY%"=="" goto ask
"%NODE%" -e "let u=process.env.FK_URL.trim().replace(/\/+$/,'');if(!/^https?:\/\//i.test(u))u='https://'+u;u=u.replace(/^(https?:\/\/)(\d+)\.(\d+)\.(\d+)\.(\d+)\.sslip\.io/i,'$1$2-$3-$4-$5.sslip.io');require('fs').writeFileSync(process.argv[1],JSON.stringify({url:u,key:process.env.FK_KEY.trim()}))" "%CFG%"
set "FK_KEY="

:run
echo.
echo Bruecke laeuft. Fenster offen lassen. (Beenden: Fenster schliessen)
echo.
"%NODE%" "%~dp0app\server.js" --bridge
echo.
echo Verbindung beendet - neuer Start in 5 Sekunden ...
timeout /t 5 >nul
goto run
