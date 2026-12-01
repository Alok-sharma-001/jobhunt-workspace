# AI Job Hunting Agent — Architecture Specification

## 1. Architectural Philosophy

The AI Job Hunting Agent is architected as a **Modular Monolith**. Rather than prematurely distributing domain logic into fragmented microservices, all bounded contexts reside within a single codebase with clean interfaces, isolated service modules, unified database migrations, and shared data contracts.

## 2. High-Level Component Diagram

```
+-------------------------------------------------------------------------+
|                              Next.js 14+ Frontend                       |
|   - App Router (React Server & Client Components)                       |
|   - Tailwind CSS & Lucide UI Library                                    |
|   - Client API Layer (TypeScript Axios/Fetch SDK)                       |
+-----------------------------------+-------------------------------------+
                                    | HTTPS / REST JSON
                                    v
+-------------------------------------------------------------------------+
|                               FastAPI Backend                           |
|                                                                         |
|  +--------------------+  +----------------------+  +-----------------+  |
|  |   Auth Context     |  |   Candidate Profile  |  | Resume Context  |  |
|  | - JWT / Bcrypt     |  | - Skills & Factsheet |  | - Parsing/Storage| |
|  +--------------------+  +----------------------+  +-----------------+  |
|  +--------------------+  +----------------------+  +-----------------+  |
|  | Job Discovery      |  | Matching Engine      |  | Applications    |  |
|  | - Normalizer       |  | - Rationale & Score  |  | - Pipeline & Logs| |
|  +--------------------+  +----------------------+  +-----------------+  |
|  +--------------------+  +----------------------+  +-----------------+  |
|  | AI Preparation     |  | Email Intelligence   |  | Notifications   |  |
|  | - Fact-Checked LLM |  | - Recruiter Parsing  |  | - Alert Center  |  |
|  +--------------------+  +----------------------+  +-----------------+  |
+-------------------+--------------------+--------------------+-----------+
                    |                    |                    |
                    v                    v                    v
      PostgreSQL 16 (Persistence)   Redis 7 (Broker)   Celery Task Workers
```

## 3. Layered Design in Backend

Each bounded context follows a 4-tier layer pattern:
1. **API Endpoints (`app/api/v1/*.py`)**: HTTP routing, query/body validation with Pydantic schemas, dependency injection of current user and database session, status code mapping.
2. **Service Layer (`app/services/*.py`)**: Pure business logic, transaction boundaries, calculation of match scores, coordinate between multiple models, invoke AI gateway.
3. **Data Access & Models (`app/models/*.py`, `app/database.py`)**: SQLAlchemy declarative models, foreign key relationships, indexes, lifecycle hooks.
4. **Schemas & DTOs (`app/schemas/*.py`)**: Ingress validation schemas and egress response schemas guaranteeing contract immutability.

## 4. Background Processing Strategy

- **Redis**: Serves as the message broker and caching layer.
- **Celery Workers**:
  - `discovery_tasks`: Executes scheduled polling of authorized public boards (e.g. Greenhouse company boards, Lever feeds).
  - `email_tasks`: Inspects recruiter response threads, triggers LLM classification of email intent, updates application stage.
  - `llm_tasks`: Offloads heavy application packet generation and PDF rendering so HTTP response times remain snappy.

## 5. Security & Isolation

- All private API routes require `Authorization: Bearer <JWT>`.
- Tenancy isolation: All queries for profiles, resumes, matches, applications, and notifications are strictly scoped by `user_id == current_user.id`.
- Data encryption: Third-party tokens and email credentials are encrypted using AES-GCM before database insertion.
