#!/usr/bin/env bash
# Epiderma — Quick-Start Setup Script
# Usage: bash scripts/setup.sh

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║     Epiderma — AI Skin Health App     ║"
echo "  ║       Quick-Start Setup Script        ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

# ── Check prerequisites ────────────────────────────────────────────────────────
echo -e "${YELLOW}Checking prerequisites...${NC}"

check_cmd() {
  if command -v "$1" &>/dev/null; then
    echo -e "  ${GREEN}✓${NC} $1 found"
  else
    echo -e "  ${RED}✗ $1 not found — please install it first${NC}"
    exit 1
  fi
}

check_cmd python3
check_cmd node
check_cmd npm

# ── .env setup ────────────────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}Setting up environment...${NC}"

if [ ! -f ".env" ]; then
  cp .env.example .env
  # Generate a secure secret key
  SECRET=$(python3 -c "import secrets; print(secrets.token_hex(32))")
  if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' "s/CHANGE_ME_GENERATE_A_SECURE_32_CHAR_KEY/$SECRET/" .env
  else
    sed -i "s/CHANGE_ME_GENERATE_A_SECURE_32_CHAR_KEY/$SECRET/" .env
  fi
  echo -e "  ${GREEN}✓${NC} .env created with auto-generated SECRET_KEY"
else
  echo -e "  ${GREEN}✓${NC} .env already exists"
fi

# ── Backend setup ─────────────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}Setting up backend (Python)...${NC}"
cd backend

if [ ! -d "venv" ]; then
  python3 -m venv venv
  echo -e "  ${GREEN}✓${NC} Virtual environment created"
fi

source venv/bin/activate
pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt
echo -e "  ${GREEN}✓${NC} Python dependencies installed"

# Create runtime directories
mkdir -p uploads reports gradcam logs models
echo -e "  ${GREEN}✓${NC} Runtime directories created"

deactivate
cd ..

# ── Frontend setup ─────────────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}Setting up frontend (Node)...${NC}"
cd frontend
npm install --silent
echo -e "  ${GREEN}✓${NC} Node dependencies installed"
cd ..

# ── Model check ───────────────────────────────────────────────────────────────
echo ""
if [ -f "backend/models/model.pth" ]; then
  echo -e "  ${GREEN}✓${NC} model.pth found — AI inference will be available"
else
  echo -e "  ${YELLOW}⚠${NC} model.pth not found at backend/models/model.pth"
  echo -e "     Place your trained PyTorch model there before running predictions."
  echo -e "     The app will start in degraded mode (all features work except AI inference)."
fi

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════╗"
echo -e "║     ✓ Setup complete!                      ║"
echo -e "╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "To start the application:"
echo ""
echo -e "  ${BLUE}# Terminal 1 — Backend${NC}"
echo -e "  cd backend"
echo -e "  source venv/bin/activate"
echo -e "  uvicorn main:app --reload --port 8000"
echo ""
echo -e "  ${BLUE}# Terminal 2 — Frontend${NC}"
echo -e "  cd frontend"
echo -e "  npm run dev"
echo ""
echo -e "  ${BLUE}# Or with Docker (single command):${NC}"
echo -e "  docker compose up --build"
echo ""
echo -e "  ${YELLOW}⚕ Remember: Epiderma is an educational tool — not a medical device.${NC}"
echo ""
