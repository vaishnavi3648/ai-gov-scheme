#!/bin/bash
# ============================================================
#  AI Government Scheme Explainer - One-Command Setup Script
#  Usage: bash setup.sh
# ============================================================

set -e

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_step() { echo -e "\n${BLUE}▶ $1${NC}"; }
print_ok()   { echo -e "${GREEN}✅ $1${NC}"; }
print_warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_err()  { echo -e "${RED}❌ $1${NC}"; }

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════╗"
echo "║    AI Government Scheme Explainer - Setup Script     ║"
echo "║           🇮🇳 Made for Indian Citizens               ║"
echo "╚══════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check prerequisites
print_step "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_err "Node.js not found. Install from https://nodejs.org (v18+)"
    exit 1
fi
NODE_VERSION=$(node --version)
print_ok "Node.js $NODE_VERSION"

if ! command -v python3 &> /dev/null; then
    print_err "Python3 not found. Install from https://python.org (v3.11+)"
    exit 1
fi
PYTHON_VERSION=$(python3 --version)
print_ok "$PYTHON_VERSION"

if ! command -v git &> /dev/null; then
    print_warn "Git not found. Some features won't work."
else
    print_ok "Git $(git --version)"
fi

# ── Backend Setup ──────────────────────────────────────────────
print_step "Setting up Backend (FastAPI)..."

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
    print_ok "Virtual environment created"
fi

# Activate venv
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

# Install dependencies (lightweight subset for fast startup)
pip install --quiet \
    fastapi==0.104.1 \
    uvicorn[standard]==0.24.0 \
    python-multipart==0.0.6 \
    python-jose[cryptography]==3.3.0 \
    passlib[bcrypt]==1.7.4 \
    sqlalchemy==2.0.23 \
    aiosqlite==0.19.0 \
    httpx==0.25.2 \
    python-dotenv==1.0.0 \
    pydantic==2.5.0 \
    pydantic-settings==2.1.0 \
    email-validator==2.1.0 \
    PyPDF2==3.0.1 \
    pdfplumber==0.10.3 \
    aiofiles==23.2.1 \
    deep-translator==1.11.4 \
    python-slugify==8.0.1

print_ok "Backend dependencies installed"

# Create .env if missing
if [ ! -f ".env" ]; then
    cp .env.example .env
    print_ok ".env created from example"
    print_warn "Edit backend/.env to add your API keys (Cloudinary, Google OAuth, etc.)"
fi

# Seed database
print_step "Seeding database with sample schemes..."
python3 -m app.utils.seed_db && print_ok "Database seeded" || print_warn "Seeding failed - will retry on startup"

cd ..

# ── Frontend Setup ──────────────────────────────────────────────
print_step "Setting up Frontend (Next.js)..."

cd frontend

# Install dependencies
npm install --legacy-peer-deps --silent
print_ok "Frontend dependencies installed"

# Create .env.local if missing
if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    print_ok ".env.local created"
fi

cd ..

# ── Done ────────────────────────────────────────────────────────
echo -e "\n${GREEN}"
echo "╔══════════════════════════════════════════════════════╗"
echo "║              🚀 Setup Complete!                      ║"
echo "╚══════════════════════════════════════════════════════╝"
echo -e "${NC}"

echo -e "${BLUE}To start the app, run these in two separate terminals:${NC}"
echo ""
echo -e "  ${YELLOW}Terminal 1 (Backend):${NC}"
echo "    cd backend"
echo "    source venv/bin/activate"
echo "    uvicorn app.main:app --reload --port 8000"
echo ""
echo -e "  ${YELLOW}Terminal 2 (Frontend):${NC}"
echo "    cd frontend"
echo "    npm run dev"
echo ""
echo -e "  ${GREEN}Then open: http://localhost:3000${NC}"
echo ""
echo -e "  ${BLUE}Admin credentials:${NC}"
echo "    Email:    admin@govscheme.ai"
echo "    Password: Admin@123456"
echo ""
echo -e "  ${BLUE}API Docs:${NC} http://localhost:8000/api/docs"
echo ""
