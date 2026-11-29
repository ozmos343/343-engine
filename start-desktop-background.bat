@echo off
title Ozmos-343 // Desktop Background Launcher
cd /d "%~dp0"

echo Starting Ozmos-343 Native Windows Desktop Wallpaper...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desktop-wallpaper-injector.ps1"
