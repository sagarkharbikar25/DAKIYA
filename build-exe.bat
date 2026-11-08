@echo off
setlocal enabledelayedexpansion

title Dakiya (डाकिया) - Desktop Executable Builder

echo =========================================================
echo               DAKIYA (डाकिया) v1.0
echo         Desktop Windows .EXE Application Builder
echo =========================================================
echo.

:: 1. Check for Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found on your system PATH!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: 2. Check and install electron & electron-builder if missing
echo [1/4] Checking packaging dependencies (electron, electron-builder)...
if not exist "node_modules\electron" (
    echo [SETUP] Installing electron and electron-builder (this happens once)...
    call npm install --save-dev electron electron-builder
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install electron dependencies. Check internet connection.
        pause
        exit /b 1
    )
) else (
    echo [OK] Electron packages already installed.
)

:: 3. Compile Client and Server Workspaces
echo.
echo [2/4] Compiling frontend and backend bundles...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Build compilation failed. Check the error log above.
    pause
    exit /b 1
)
echo [OK] Build artifacts ready in client\dist and server\dist.

:: 4. Package Windows .EXE with electron-builder
echo.
echo [3/4] Packaging Dakiya into standalone Windows executable (.exe)...
echo [INFO] Generating both Portable .exe and Windows Setup Installer...
call npx electron-builder --win portable nsis
if %errorlevel% neq 0 (
    echo [ERROR] Electron packaging encountered an error.
    pause
    exit /b 1
)

:: 5. Success summary
echo.
echo =========================================================
echo               BUILD SUCCESSFUL! 🎉
echo =========================================================
echo.
echo Your Windows executables are located in:
echo   d:\dakiya\dist-electron\
echo.
echo 1. Portable EXE: Runs immediately without installation!
echo 2. Setup Installer: Installs to Windows Start Menu and Desktop!
echo.
echo Opening output directory in Windows Explorer...
start "" "%~dp0dist-electron"

pause
