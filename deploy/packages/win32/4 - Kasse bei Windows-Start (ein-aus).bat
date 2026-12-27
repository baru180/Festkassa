@echo off
chcp 65001 >nul
title Festkassa - Kasse bei Windows-Start
set "LNK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Festkassa Kasse.lnk"
if exist "%LNK%" (
  del "%LNK%"
  echo Autostart AUS: Die Kasse startet nicht mehr automatisch mit Windows.
  pause
  exit /b
)
set "FK_TARGET=%~dp02 - Kasse starten.bat"
set "FK_DIR=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:APPDATA+'\Microsoft\Windows\Start Menu\Programs\Startup\Festkassa Kasse.lnk'); $s.TargetPath=$env:FK_TARGET; $s.WorkingDirectory=$env:FK_DIR; $s.WindowStyle=7; $s.Save()"
echo Autostart EIN: Die Kasse startet ab jetzt automatisch nach dem Anmelden bei Windows.
echo (Nochmal ausfuehren = wieder ausschalten)
pause
