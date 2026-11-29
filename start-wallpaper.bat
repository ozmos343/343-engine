@echo off
title Ozmos-343 // Infinity Wallpaper Engine Launcher
echo ============================================================
echo   OZMOS-343 // INFINITY DATAMOSH LIVING WALLPAPER
echo ============================================================
echo.

:: Check if server is already responding on port 3000
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000' -TimeoutSec 1 -UseBasicParsing; exit 0 } catch { exit 1 }"
if %ERRORLEVEL% NEQ 0 (
    echo [*] Starting local wallpaper engine server on port 3000...
    start /min "Ozmos-343 Server" node server.js
    timeout /t 2 /nobreak >nul
) else (
    echo [*] Local server already active on http://localhost:3000.
)

echo [*] Launching wallpaper display...
echo.
echo Shortkey Cheat Sheet:
echo   [ H ] - Toggle Clean Wallpaper Mode (Hides all UI chrome)
echo   [ F ] - Toggle Fullscreen
echo   [ V ] - Toggle Auto-Pilot Generative VJ Mode
echo   [ O ] - Open Orchestrator & DSL Sequencer Drawer
echo   [ P ] - Play / Pause Current Script
echo   [ 1-0 ] - Trigger 10-Effect Glitch Suite
echo   [ Space ] - Datamosh Glitch Burst
echo.

:: Try Microsoft Edge app mode first (default on Windows 10/11)
where msedge >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start msedge --app=http://localhost:3000?mode=wallpaper --start-maximized
    exit /b 0
)

:: Fallback to Chrome
where chrome >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start chrome --app=http://localhost:3000?mode=wallpaper --start-maximized
    exit /b 0
)

:: Fallback to default browser
start http://localhost:3000?mode=wallpaper
