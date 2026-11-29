@echo off
title 343·Eternity Engine (343·E²) // Stop Desktop Wallpaper
echo Stopping 343·Eternity Engine Wallpaper instance...
taskkill /F /FI "WINDOWTITLE eq 343·Eternity Engine*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq 343·E²*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq Ozmos-343*" >nul 2>&1
taskkill /F /IM msedge.exe /FI "IMAGENAME eq msedge.exe" /FI "MEMUSAGE gt 1" /FI "WINDOWTITLE eq 343·Eternity Engine*" >nul 2>&1
taskkill /F /IM msedge.exe /FI "IMAGENAME eq msedge.exe" /FI "MEMUSAGE gt 1" /FI "WINDOWTITLE eq Ozmos-343*" >nul 2>&1
echo Done! Wallpaper closed and desktop restored.
pause
