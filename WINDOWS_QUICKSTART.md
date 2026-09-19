# Epiderma — Windows Quick Start Guide

## Prerequisites

Install these first if you don't have them:

| Tool | Download |
|------|----------|
| Python 3.11+ | https://python.org/downloads — ✅ check "Add Python to PATH" |
| Node.js 20+ | https://nodejs.org/en/download |

---

## Step 1 — Open PowerShell in the epiderma folder

Right-click inside the `epiderma\` folder → **"Open in Terminal"**  
(or open PowerShell and `cd` to the folder)

## Step 2 — Allow script execution (once)

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Step 3 — Run setup

```powershell
.\scripts\setup.ps1
```

This will:
- Create a Python virtual environment
- Install all Python dependencies
- Install all Node dependencies  
- Auto-generate a SECRET_KEY in `.env`
- Create `start_backend.bat` and `start_frontend.bat`

## Step 4 — Add your model (optional)

Place your trained PyTorch model at:
```
backend\models\model.pth
```
Without it, the app runs in degraded mode (everything works except AI predictions).

## Step 5 — Start the app

**Option A — Double-click (easiest):**
1. Double-click `scripts\start_backend.bat`  
2. Double-click `scripts\start_frontend.bat`

**Option B — PowerShell (two windows):**

Window 1:
```powershell
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

Window 2:
```powershell
cd frontend
npm run dev
```

## Step 6 — Open the app

Visit: **http://localhost:5173**

---

## Troubleshooting

**"uvicorn is not recognized"**  
→ Make sure you activated the venv: `venv\Scripts\activate`

**"npm is not recognized"**  
→ Restart PowerShell after installing Node.js (PATH needs to refresh)

**"cannot be loaded because running scripts is disabled"**  
→ Run: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

**Python packages fail to install (torch)**  
→ `pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu`  
→ Then re-run `pip install -r requirements.txt`

**Port 8000 already in use**  
→ `uvicorn main:app --reload --port 8001`  
→ Update `VITE_API_URL=http://localhost:8001/api/v1` in `.env`

---

> ⚕ **Epiderma is an educational AI tool — not a medical diagnostic device.**  
> Always consult a qualified dermatologist for skin concerns.
