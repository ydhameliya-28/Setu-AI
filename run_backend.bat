@echo off
setlocal enabledelayedexpansion

echo ==============================================================================
echo [Setu AI] Starting FastAPI Backend Service (Port 8000)
echo ==============================================================================

cd /d "%~dp0"
set "PYTHONPATH=%~dp0;%PYTHONPATH%"

rem Determine project root and python executable
if exist "venv\Scripts\python.exe" (
    set "PYTHON_EXE=venv\Scripts\python.exe"
) else if exist "..\venv\Scripts\python.exe" (
    set "PYTHON_EXE=..\venv\Scripts\python.exe"
) else (
    set "PYTHON_EXE=python"
)

rem Load .env file if available
if exist "backend\.env" (
    for /f "usebackq tokens=1,* delims==" %%A in ("backend\.env") do (
        if not "%%A"=="" set "%%A=%%B"
    )
) else if exist ".env" (
    for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
        if not "%%A"=="" set "%%A=%%B"
    )
)

set "HOST=%HOST%"
if "%HOST%"=="" set "HOST=0.0.0.0"
set "PORT=%PORT%"
if "%PORT%"=="" set "PORT=8000"

echo [Setu AI] Launching FastAPI at http://localhost:%PORT%
echo [Setu AI] Swagger Docs: http://localhost:%PORT%/docs
echo [Setu AI] Health Endpoint: http://localhost:%PORT%/health
echo.

"%PYTHON_EXE%" -m uvicorn backend.main:app --host %HOST% --port %PORT% --reload

pause
