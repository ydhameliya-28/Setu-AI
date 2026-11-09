@echo off
setlocal enabledelayedexpansion

echo ==============================================================================
echo [Setu AI] Starting Next.js Frontend Service (Port 3000)
echo ==============================================================================

cd /d "%~dp0frontend"

rem Verify Node.js and npm
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js and npm are required to run the Next.js frontend!
    echo Please install Node.js (v18+) from https://nodejs.org
    pause
    exit /b 1
)

rem Install dependencies if node_modules is missing
if not exist "node_modules" (
    echo [Setu AI] node_modules not detected. Installing dependencies...
    call npm install
)

echo [Setu AI] Connecting to Backend at: %NEXT_PUBLIC_API_URL% (default http://localhost:8000)
echo [Setu AI] Launching Next.js UI at: http://localhost:3000
echo.

call npm run dev

pause
