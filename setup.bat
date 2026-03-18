@echo off
:: ============================================================
::  AI Government Scheme Explainer - Windows Setup Script
::  Usage: setup.bat
:: ============================================================

echo.
echo ====================================================
echo   AI Government Scheme Explainer - Setup (Windows)
echo ====================================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js found

:: Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found. Install from https://python.org
    pause
    exit /b 1
)
echo [OK] Python found

:: Backend setup
echo.
echo [1/4] Setting up Backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install fastapi uvicorn[standard] python-multipart python-jose[cryptography] passlib[bcrypt] sqlalchemy aiosqlite httpx python-dotenv pydantic pydantic-settings email-validator PyPDF2 pdfplumber aiofiles deep-translator python-slugify --quiet
if not exist .env copy .env.example .env
python -m app.utils.seed_db
cd ..

:: Frontend setup
echo.
echo [2/4] Setting up Frontend...
cd frontend
if not exist .env.local copy .env.example .env.local
npm install --legacy-peer-deps --silent
cd ..

echo.
echo ====================================================
echo   Setup Complete!
echo ====================================================
echo.
echo To start the app, open TWO command prompts:
echo.
echo   CMD 1 (Backend):
echo     cd backend
echo     venv\Scripts\activate
echo     uvicorn app.main:app --reload --port 8000
echo.
echo   CMD 2 (Frontend):
echo     cd frontend
echo     npm run dev
echo.
echo   Open: http://localhost:3000
echo   Admin: admin@govscheme.ai / Admin@123456
echo.
pause
