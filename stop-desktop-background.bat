@echo off
title Ozmos-343 // Stop Desktop Wallpaper
echo Stopping Ozmos-343 Wallpaper instance...
taskkill /F /FI "WINDOWTITLE eq Ozmos-343*" >nul 2>&1
taskkill /F /IM msedge.exe /FI "IMAGENAME eq msedge.exe" /FI "MEMUSAGE gt 1" /FI "WINDOWTITLE eq Ozmos-343*" >nul 2>&1
echo Done! Wallpaper closed and desktop restored.
pause
