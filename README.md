# AI Job Hunting Agent

> Production-oriented AI Job Hunting Agent with verifiable job discovery, ground-truth candidate matching, fact-checked application preparation, pipeline tracking, and automated recruiter email intelligence.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black.svg?style=flat&logo=next.js)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791.svg?style=flat&logo=postgresql)](https://www.postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Deployment-Docker%20Compose-2496ED.svg?style=flat&logo=docker)](https://www.docker.com)

---

## 🌟 Key Features

- **Ground-Truth Candidate Profiles**: Verified candidate factsheet preventing generative hallucination of credentials.
- **Transparent Match Scoring**: Clear, explainable breakdown of candidate skills vs job requirements with actionable gap analysis.
- **Application Pipeline Tracking**: Complete Kanban and table views tracking applications across states (`Discovered`, `Saved`, `Preparing`, `Ready to Submit`, `Submitted`, `Interviewing`, `Offer`, `Rejected`).
- **Immutable Audit Logging**: Every state change records the actor, reason, and timestamp.
- **Strict Automation Guardrails**: No unauthorized scraping, no CAPTCHA cracking. Automated discovery + **Manual Handoff Mode** for high-integrity submissions.
- **Modern SaaS Dashboard**: 12 responsive views in Next.js with TypeScript and Tailwind CSS.

---

## 📁 Repository Structure

```
├── docker-compose.yml       # Multi-service local & staging orchestration
├── .env.example             # Documented environment configuration template
├── backend/                 # FastAPI modular monolith application
│   ├── app/
│   │   ├── api/v1/          # REST endpoints (auth, profile, resumes, jobs, matches, applications)
│   │   ├── models/          # SQLAlchemy database models
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── services/        # Business logic & matching engine
│   │   ├── tasks/           # Celery background workers
│   │   └── main.py          # FastAPI application factory
│   └── tests/               # Pytest automated test suite
├── frontend/                # Next.js 14 App Router dashboard
│   ├── src/app/             # 12 functional SaaS pages
│   └── src/components/      # Reusable UI component library
└── docs/                    # Full technical documentation suite
    ├── PRD.md               # Product Requirements Document
    ├── ARCHITECTURE.md      # System architecture & component design
    ├── DATABASE.md          # Entity schemas & ER diagrams
    ├── API.md               # REST API reference
    ├── INTEGRATIONS.md      # Connector policies & rules
    ├── SECURITY.md          # Threat model & safety controls
    ├── TESTING.md           # Test strategy & commands
    ├── DEPLOYMENT.md        # Docker & local deployment guides
    └── IMPLEMENTATION_STATUS.md # Live feature tracker & test logs
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Docker & Docker Compose **or** Python 3.10+ and Node.js 18+

### 2. Run with Docker Compose
```bash
cp .env.example .env
docker compose up --build -d
```
- Open Dashboard: [http://localhost:3001](http://localhost:3001)
- Open API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
- API Health Check: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

### 3. Run Backend Tests
```bash
pytest backend/tests/ -v
```

---

## 📜 Compliance & Ethics

This project enforces strict automation safety rules. Automated job discovery is limited to public authorized APIs and feeds. Application submissions prioritize official partner endpoints and structured manual handoffs to protect candidate accounts and maintain employer trust.
