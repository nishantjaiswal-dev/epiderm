@echo off
title Epiderma Backend
cd /d "%~dp0..\backend"
if not exist venv (
    echo [ERROR] Run scripts\setup.ps1 first to install dependencies.
    pause
    exit /b 1
)
call venv\Scripts\activate
echo [Epiderma] Starting backend on http://localhost:8000 ...
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
