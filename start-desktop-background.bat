@echo off
title 343·Eternity Engine (343·E²) // Desktop Background Launcher
cd /d "%~dp0"

echo Starting 343·Eternity Engine (343·E²) Native Windows Desktop Wallpaper...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desktop-wallpaper-injector.ps1"
