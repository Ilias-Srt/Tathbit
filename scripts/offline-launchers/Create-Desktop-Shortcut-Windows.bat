@echo off
title Tathbit - Create Desktop Shortcut
chcp 65001 >nul
cd /d "%~dp0"
if not exist "%~dp0Start-Tathbit-Windows.bat" (
    echo [ERROR] Could not find "Start-Tathbit-Windows.bat" in this folder.
    pause
    exit /b 1
)
set "TATHBIT_DIR=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$shell = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $lnk = $shell.CreateShortcut((Join-Path $desktop 'Tathbit.lnk')); $lnk.TargetPath = (Join-Path $env:TATHBIT_DIR 'Start-Tathbit-Windows.bat'); $lnk.WorkingDirectory = $env:TATHBIT_DIR; $lnk.WindowStyle = 7; $lnk.Description = 'Tathbit - Quran Mutashabihat Workbench (Offline Desktop App)'; $lnk.Save(); Write-Host 'Desktop shortcut created: Tathbit' -ForegroundColor Green"
echo.
echo Done! You can now start Tathbit directly from your Windows Desktop.
pause
