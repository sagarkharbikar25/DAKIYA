@echo off
setlocal enabledelayedexpansion

title Dakiya (डाकिया) - Cold Outreach System

echo =========================================================
echo               DAKIYA (डाकिया) v1.0
echo       Privacy-First Job Application Outreach Engine
echo =========================================================
echo.

:: 1. Check for Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found on your system PATH!
    echo Please install Node.js (v18 or higher) from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: 2. Check for optional rebuild flag or missing build artifacts
if "%1"=="--build" (
    echo [BUILD] Compiling client and server workspaces...
    call npm run build --workspace=@dakiya/client
    call npm run build --workspace=@dakiya/server
) else if "%1"=="--rebuild" (
    echo [BUILD] Compiling client and server workspaces...
    call npm run build --workspace=@dakiya/client
    call npm run build --workspace=@dakiya/server
) else (
    if not exist "client\dist\index.html" (
        echo [SETUP] Client production build not found. Compiling client SPA...
        call npm run build --workspace=@dakiya/client
        if %errorlevel% neq 0 (
            echo [ERROR] Failed to compile client. Please check the logs above.
            pause
            exit /b 1
        )
    )

    if not exist "server\dist\index.js" (
        echo [SETUP] Server production build not found. Compiling server TypeScript...
        call npm run build --workspace=@dakiya/server
        if %errorlevel% neq 0 (
            echo [ERROR] Failed to compile server. Please check the logs above.
            pause
            exit /b 1
        )
    )
)

:: 3. Launch browser after a short delay in background
echo [STARTING] Opening Dakiya in your default browser...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:4747"

:: 4. Start unified Express production server on 127.0.0.1:4747
echo [RUNNING] Starting Dakiya application server at http://localhost:4747...
echo [INFO] Press Ctrl+C in this terminal window to stop the application safely.
echo.

node server\dist\index.js

pause

