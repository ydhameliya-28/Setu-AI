@echo off
title Setu AI Full Stack Launcher
echo ========================================================
echo               Starting Setu AI Project
echo   (FastAPI Backend on :8000 + Next.js Frontend on :3000)
echo ========================================================
echo.
cd /d "%~dp0"

echo 1. Starting FastAPI Backend (Port 8000)...
start "Setu AI - Backend Service (Port 8000)" call run_backend.bat

echo 2. Waiting 3 seconds for backend initialization...
timeout /t 3 /nobreak >nul

echo 3. Starting Next.js Frontend (Port 3000)...
start "Setu AI - Frontend Service (Port 3000)" call run_frontend.bat

echo.
echo ========================================================
echo  All services launched in separate windows!
echo  - Frontend Web UI:  http://localhost:3000
echo  - Backend API Docs: http://localhost:8000/docs
echo  - Backend Health:   http://localhost:8000/health
echo.
echo  To run services independently:
echo    Backend only:  call run_backend.bat
echo    Frontend only: call run_frontend.bat
echo    Docker Stack:  docker-compose up --build
echo ========================================================
echo.
pause
