# 🇮🇳 AI Government Scheme Explainer

A production-ready SaaS platform that uses AI to explain, summarize, translate, and answer questions about Indian government schemes in simple language.

![Tech Stack](https://img.shields.io/badge/Next.js-14-black) ![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green) ![Python](https://img.shields.io/badge/Python-3.11-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (Vercel)                     │
│              Next.js 14 + TypeScript + Tailwind CSS          │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API / WebSocket
┌────────────────────────▼────────────────────────────────────┐
│                    BACKEND (Render/Railway)                   │
│                    FastAPI + Python 3.11                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐ │
│  │Auth/JWT  │  │ Schemes  │  │   AI     │  │   Admin     │ │
│  │+ Google  │  │  CRUD    │  │Services  │  │  Dashboard  │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────────┘ │
└────────┬──────────────┬──────────────┬───────────────────────┘
         │              │              │
┌────────▼──┐  ┌────────▼──┐  ┌───────▼──────┐
│ Supabase  │  │Cloudinary │  │ HuggingFace  │
│PostgreSQL │  │  Storage  │  │   AI APIs    │
└───────────┘  └───────────┘  └──────────────┘
```

## 📁 Folder Structure

```
ai-gov-scheme/
├── frontend/          # Next.js 14 App
├── backend/           # FastAPI Python API
├── ai_models/         # AI model configs & prompts
├── database/          # SQL migrations
├── deployment/        # Docker & deployment configs
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Python 3.11+
- Git

### 1. Clone & Setup

```bash
git clone https://github.com/YOUR_USERNAME/ai-gov-scheme.git
cd ai-gov-scheme
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Fill in your .env values
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Fill in your .env.local values
npm run dev
```

Visit: http://localhost:3000

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm install -g vercel
vercel --prod
```

### Backend → Render
1. Push to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo → select `backend/` folder
4. Build: `pip install -r requirements.txt`
5. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Database → Supabase
1. Go to https://supabase.com → New Project
2. Run `database/schema.sql` in SQL editor
3. Copy connection string to backend `.env`

---

## 📦 GitHub Push

```bash
git init
git add .
git commit -m "initial commit: AI Government Scheme Explainer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-gov-scheme.git
git push -u origin main
```

---

## ✨ Features

| Feature | Status |
|---------|--------|
| PDF/Text Upload | ✅ |
| AI Summarization (BART) | ✅ |
| Simple Language Explanation | ✅ |
| Multi-language Translation | ✅ |
| Eligibility Checker | ✅ |
| AI Chatbot | ✅ |
| Admin Dashboard | ✅ |
| JWT + Google OAuth | ✅ |
| Analytics | ✅ |
| Responsive UI | ✅ |

---

## 🔑 Environment Variables

See `frontend/.env.example` and `backend/.env.example`

---

## 📄 License

MIT License - Free to use and modify.
