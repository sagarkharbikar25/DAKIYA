@echo off
title Dakiya Dev Mode

echo =========================================================
echo              DAKIYA (डाकिया) - Dev Mode
echo   Starting Backend (4747) and Frontend (5173 with HMR)
echo =========================================================
echo.

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found on your system PATH!
    pause
    exit /b 1
)

echo [STARTING] Launching Server and Client concurrently...

start "Dakiya Server (Port 4747)" cmd /k "npm run dev --workspace=@dakiya/server"
start "Dakiya Client (Port 5173)" cmd /k "npm run dev --workspace=@dakiya/client"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo [READY] Development environment started!
echo Frontend: http://localhost:5173
echo Backend:  http://127.0.0.1:4747
echo.

