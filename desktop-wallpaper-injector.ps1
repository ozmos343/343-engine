# desktop-wallpaper-injector.ps1
# Native Windows Desktop Wallpaper Injector (WorkerW / Progman Pinning)
# Pins Ozmos-343 WebGL Datamosh Engine directly behind your Windows desktop icons.

Add-Type -AssemblyName System.Windows.Forms

$csharpSource = @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

public class DesktopInjector {
    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern IntPtr FindWindowEx(IntPtr hwndParent, IntPtr hwndChildAfter, string lpszClass, string lpszWindow);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool MoveWindow(IntPtr hWnd, int X, int Y, int nWidth, int nHeight, bool bRepaint);

    [DllImport("user32.dll")]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    public static IntPtr FindDesktopWorkerW() {
        IntPtr progman = FindWindow("Progman", null);
        IntPtr result;
        SendMessageTimeout(progman, 0x052C, new IntPtr(0xD), new IntPtr(1), 0, 1000, out result);

        IntPtr workerw = IntPtr.Zero;
        EnumWindows((hWnd, lParam) => {
            IntPtr defView = FindWindowEx(hWnd, IntPtr.Zero, "SHELLDLL_DefView", null);
            if (defView != IntPtr.Zero) {
                workerw = FindWindowEx(IntPtr.Zero, hWnd, "WorkerW", null);
            }
            return true;
        }, IntPtr.Zero);

        if (workerw == IntPtr.Zero) {
            workerw = progman;
        }
        return workerw;
    }

    public static bool AttachToDesktop(IntPtr targetHwnd, int width, int height) {
        IntPtr workerW = FindDesktopWorkerW();
        if (workerW == IntPtr.Zero || targetHwnd == IntPtr.Zero) return false;

        // Strip window frame and title bar styles
        int GWL_STYLE = -16;
        int WS_VISIBLE = 0x10000000;
        int WS_CHILD = 0x40000000;
        SetWindowLong(targetHwnd, GWL_STYLE, WS_VISIBLE | WS_CHILD);

        SetParent(targetHwnd, workerW);
        MoveWindow(targetHwnd, 0, 0, width, height, true);
        return true;
    }
}
'@

Add-Type -TypeDefinition $csharpSource -ErrorAction SilentlyContinue

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  343·ETERNITY ENGINE (343·E²) // DESKTOP WALLPAPER INJECTOR" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Ensure Server is running
$serverActive = $false
try {
    $res = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 1 -UseBasicParsing -ErrorAction Stop
    $serverActive = $true
} catch {
    $serverActive = $false
}

if (-not $serverActive) {
    Write-Host "[*] Starting local engine server on port 3000..." -ForegroundColor Yellow
    Start-Process -FilePath "node" -ArgumentList "server.js" -WindowStyle Hidden
    Start-Sleep -Seconds 2
} else {
    Write-Host "[*] Engine server already running on http://localhost:3000" -ForegroundColor Green
}

# 2. Locate Edge or Chrome browser executable
$tempProfile = Join-Path $env:TEMP "OzmosWallpaperEdgeProfile"
$edgeCmd = Get-Command "msedge.exe" -ErrorAction SilentlyContinue
$edgePath = $null
if ($edgeCmd) {
    $edgePath = $edgeCmd.Source
}
if (-not $edgePath -or -not (Test-Path $edgePath)) {
    if (Test-Path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") {
        $edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    } elseif (Test-Path "C:\Program Files\Microsoft\Edge\Application\msedge.exe") {
        $edgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
    } else {
        $chromeCmd = Get-Command "chrome.exe" -ErrorAction SilentlyContinue
        if ($chromeCmd) {
            $edgePath = $chromeCmd.Source
        } elseif (Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe") {
            $edgePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
        } elseif (Test-Path "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe") {
            $edgePath = "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
        }
    }
}

Write-Host "[*] Launching borderless wallpaper client..." -ForegroundColor Yellow
$proc = Start-Process -FilePath $edgePath -ArgumentList @(
    "--app=http://localhost:3000?mode=wallpaper",
    "--user-data-dir=`"$tempProfile`"",
    "--no-first-run",
    "--disable-features=TranslateUI",
    "--disable-pinch",
    "--window-position=0,0",
    "--kiosk"
) -PassThru

# 3. Wait for the window to spawn and grab its HWND
Start-Sleep -Milliseconds 2200

$targetHwnd = [IntPtr]::Zero
$attempts = 0
while ($targetHwnd -eq [IntPtr]::Zero -and $attempts -lt 15) {
    Start-Sleep -Milliseconds 300
    $attempts++
    
    # Check top-level windows for our process or window title
    [DesktopInjector]::EnumWindows((New-Object DesktopInjector+EnumWindowsProc({
        param($hWnd, $lParam)
        $sb = New-Object System.Text.StringBuilder 256
        [DesktopInjector]::GetWindowText($hWnd, $sb, 256) | Out-Null
        $title = $sb.ToString()

        if ($title -like "*Ozmos-343*") {
            $script:foundHwnd = $hWnd
            return $false # Stop enumerating
        }
        return $true
    })), [IntPtr]::Zero) | Out-Null

    if ($script:foundHwnd) {
        $targetHwnd = $script:foundHwnd
    }
}

if ($targetHwnd -ne [IntPtr]::Zero) {
    $screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    Write-Host "[*] Found wallpaper window (HWND: $targetHwnd). Pinning behind desktop icons..." -ForegroundColor Yellow
    $ok = [DesktopInjector]::AttachToDesktop($targetHwnd, $screen.Width, $screen.Height)
    
    if ($ok) {
        Write-Host ""
        Write-Host "[SUCCESS] Ozmos-343 is now pinned directly into Windows Desktop!" -ForegroundColor Green
        Write-Host "          Desktop icons sit cleanly on top of the living WebGL canvas." -ForegroundColor Cyan
        Write-Host "          Zero third-party apps, zero fees, 100% native." -ForegroundColor Green
        Write-Host ""
        Write-Host "Press [H] on the canvas anytime to toggle studio controls." -ForegroundColor Gray
    } else {
        Write-Host "[!] Could not attach to WorkerW, window remains in borderless kiosk mode." -ForegroundColor Yellow
    }
} else {
    Write-Host "[*] Borderless wallpaper running in fullscreen kiosk mode." -ForegroundColor Green
}
