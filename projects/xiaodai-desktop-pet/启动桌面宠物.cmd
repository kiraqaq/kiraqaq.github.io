@echo off
setlocal
cd /d "%~dp0"

if not exist "%~dp0assets\wave.png" (
  echo [desktop pet] sprite frames are missing - expected assets\wave.png, sit.png, cheer.png
  pause
  exit /b 1
)

rem pet.ps1 guards against a second instance itself, so this is safe to double-click
start "" powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0pet.ps1"
exit /b 0
