@echo off
title Epiderma Frontend
cd /d "%~dp0..\frontend"
if not exist node_modules (
    echo [ERROR] Run scripts\setup.ps1 first to install dependencies.
    pause
    exit /b 1
)
echo [Epiderma] Starting frontend on http://localhost:5173 ...
npm run dev
pause
