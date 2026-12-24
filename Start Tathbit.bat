@echo off
chcp 65001 >nul
title Tathbit — تثبيت
cd /d "%~dp0"

echo ============================================================
echo   Tathbit · تثبيت
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [FEHLER] Node.js wurde nicht gefunden. Bitte Node.js installieren.
  pause
  exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
  echo Installiere Abhaengigkeiten...
  call npm.cmd install
  if errorlevel 1 (
    echo [FEHLER] npm install ist fehlgeschlagen.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" (
  echo Erstelle Offline-PWA Build...
  call npm.cmd run build
  if errorlevel 1 (
    echo [FEHLER] Build ist fehlgeschlagen.
    pause
    exit /b 1
  )
)

echo Starte lokalen Offline-Server und oeffne den Browser...
echo Zum Beenden einfach dieses Fenster schliessen (oder Strg+C).
echo.
node "node_modules\vite\bin\vite.js" preview --host --port 4173 --open
if errorlevel 1 (
  echo.
  echo [HINWEIS] Server wurde beendet oder Port war blockiert.
  pause
)
