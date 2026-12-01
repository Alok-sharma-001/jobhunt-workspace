# AI Job Hunting Agent — Deployment Guide

## 1. Docker Compose (Local & Production-ready Staging)

The stack is orchestrated using `docker-compose.yml`:
- `backend`: FastAPI Python application server (Port `8000`)
- `frontend`: Next.js web application (Port `3001` mapped to internal `3000`)
- `postgres`: PostgreSQL 16 database (Port `5434` mapped to internal `5432`)
- `redis`: Redis 7 in-memory cache and queue (Port `6380` mapped to internal `6379`)
- `celery_worker`: Background Celery task consumer
- `celery_beat`: Periodic scheduler for job discovery and email sync

### Quickstart with Docker Compose

1. Copy environment template:
   ```bash
   cp .env.example .env
   ```
2. Build and start containers:
   ```bash
   docker compose up --build -d
   ```
3. Run database migrations:
   ```bash
   docker compose exec backend alembic upgrade head
   ```
4. Access services:
   - Dashboard UI: `http://localhost:3001`
   - FastAPI Docs: `http://localhost:8000/docs`
   - Health Check: `http://localhost:8000/api/v1/health`

## 2. Local Host Development (Without Docker)

### Backend
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
cd backend
export DATABASE_URL="sqlite:///./dev.db"
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev -- -p 3001
```
