# Epiderma — Windows PowerShell Setup Script
# Run from the epiderma\ folder:  .\scripts\setup.ps1

$ErrorActionPreference = "Stop"

function Write-Green($msg) { Write-Host $msg -ForegroundColor Green }
function Write-Yellow($msg) { Write-Host $msg -ForegroundColor Yellow }
function Write-Red($msg) { Write-Host $msg -ForegroundColor Red }
function Write-Blue($msg) { Write-Host $msg -ForegroundColor Cyan }

Write-Blue ""
Write-Blue "  ============================================="
Write-Blue "     Epiderma -- AI Skin Health App"
Write-Blue "       Windows PowerShell Setup Script"
Write-Blue "  ============================================="
Write-Blue ""

# ── Check we're in the right directory ────────────────────────────────────────
if (-not (Test-Path "backend\main.py")) {
    Write-Red "ERROR: Please run this script from the epiderma\ root directory."
    Write-Red "  cd epiderma"
    Write-Red "  .\scripts\setup.ps1"
    exit 1
}

# ── Check prerequisites ────────────────────────────────────────────────────────
Write-Yellow "Checking prerequisites..."

# Python
try {
    $pyver = python --version 2>&1
    Write-Green "  [OK] $pyver"
} catch {
    Write-Red "  [MISSING] Python not found. Download from https://python.org"
    exit 1
}

# Node
try {
    $nodever = node --version 2>&1
    Write-Green "  [OK] Node $nodever"
} catch {
    Write-Red "  [MISSING] Node.js not found. Download from https://nodejs.org"
    exit 1
}

# npm
try {
    $npmver = npm --version 2>&1
    Write-Green "  [OK] npm $npmver"
} catch {
    Write-Red "  [MISSING] npm not found."
    exit 1
}

# ── .env setup ────────────────────────────────────────────────────────────────
Write-Yellow "`nSetting up environment..."

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    # Generate a random secret key using Python
    $secret = python -c "import secrets; print(secrets.token_hex(32))"
    (Get-Content ".env") -replace "CHANGE_ME_GENERATE_A_SECURE_32_CHAR_KEY", $secret | Set-Content ".env"
    Write-Green "  [OK] .env created with auto-generated SECRET_KEY"
} else {
    Write-Green "  [OK] .env already exists"
}

# ── Backend setup ─────────────────────────────────────────────────────────────
Write-Yellow "`nSetting up backend (Python)..."
Set-Location backend

if (-not (Test-Path "venv")) {
    python -m venv venv
    Write-Green "  [OK] Virtual environment created"
}

# Activate venv and install deps
& "venv\Scripts\python.exe" -m pip install --quiet --upgrade pip
& "venv\Scripts\pip.exe" install --quiet -r requirements.txt
Write-Green "  [OK] Python dependencies installed"

# Create runtime directories
@("uploads","reports","gradcam","logs","models") | ForEach-Object {
    New-Item -ItemType Directory -Force -Path $_ | Out-Null
}
Write-Green "  [OK] Runtime directories created"

Set-Location ..

# ── Frontend setup ─────────────────────────────────────────────────────────────
Write-Yellow "`nSetting up frontend (Node)..."
Set-Location frontend
npm install --silent
Write-Green "  [OK] Node dependencies installed"
Set-Location ..

# ── Model check ───────────────────────────────────────────────────────────────
Write-Yellow ""
if (Test-Path "backend\models\model.pth") {
    Write-Green "  [OK] model.pth found -- AI inference will be available"
} else {
    Write-Host "  [!] model.pth not found at backend\models\model.pth" -ForegroundColor Yellow
    Write-Host "      Place your trained PyTorch model there before running predictions." -ForegroundColor Yellow
    Write-Host "      The app starts in degraded mode without it." -ForegroundColor Yellow
}

# ── Write start scripts ────────────────────────────────────────────────────────
# Backend start script
@"
@echo off
cd /d "%~dp0.."
call backend\venv\Scripts\activate
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
"@ | Set-Content "scripts\start_backend.bat"

# Frontend start script
@"
@echo off
cd /d "%~dp0..\frontend"
npm run dev
"@ | Set-Content "scripts\start_frontend.bat"

Write-Green "  [OK] start_backend.bat and start_frontend.bat created in scripts\"

# ── Done ──────────────────────────────────────────────────────────────────────
Write-Blue ""
Write-Green "============================================="
Write-Green "  Setup complete!"
Write-Green "============================================="
Write-Blue ""
Write-Host "To start Epiderma, open TWO PowerShell windows:" -ForegroundColor White
Write-Blue ""
Write-Blue "  Window 1 -- Backend API:"
Write-Host "    cd backend" -ForegroundColor White
Write-Host "    venv\Scripts\activate" -ForegroundColor White
Write-Host "    uvicorn main:app --reload --port 8000" -ForegroundColor White
Write-Blue ""
Write-Blue "  Window 2 -- Frontend:"
Write-Host "    cd frontend" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor White
Write-Blue ""
Write-Host "  OR just double-click:" -ForegroundColor White
Write-Host "    scripts\start_backend.bat  (then)" -ForegroundColor White
Write-Host "    scripts\start_frontend.bat" -ForegroundColor White
Write-Blue ""
Write-Host "  App will open at: http://localhost:5173" -ForegroundColor Cyan
Write-Yellow ""
Write-Yellow "  Remember: Epiderma is an educational tool -- not a medical device."
Write-Yellow ""
