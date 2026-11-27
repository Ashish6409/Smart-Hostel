@echo off
title Smart Hostel System Starter
cd /d "%~dp0"

echo ========================================================
echo   STARTING SMART HOSTEL MANAGEMENT SYSTEM
echo ========================================================
echo.

echo [1/4] Checking ports and clearing any lingering processes...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":3000 "') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5000 "') do taskkill /F /PID %%a >nul 2>&1

echo [2/4] Ensuring PostgreSQL database is running on port 5432...
netstat -aon | findstr ":5432 " >nul 2>&1
if %errorlevel% neq 0 (
  start "" /b "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" start -D "C:\Program Files\PostgreSQL\18\data" >nul 2>&1
  timeout /t 2 /nobreak >nul
)

echo [3/4] Starting Backend API on http://localhost:5000...
start "Smart Hostel Backend API (Port 5000)" cmd /k "cd /d "%~dp0server" && npm run dev"

timeout /t 3 /nobreak >nul

echo [4/4] Starting Frontend UI on http://localhost:3000...
start "Smart Hostel Frontend UI (Port 3000)" cmd /k "cd /d "%~dp0client" && npm run dev"

timeout /t 4 /nobreak >nul

echo Opening application in your browser...
start http://localhost:3000

echo.
echo ========================================================
echo   SYSTEM IS READY!
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000
echo ========================================================
