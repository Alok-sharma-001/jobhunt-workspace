# AI Job Hunting Agent — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** In Progress (Phased Implementation)  
**Target Audience:** Proactive Job Seekers, Career Switchers, Engineering Professionals  

---

## 1. Executive Summary

The **AI Job Hunting Agent** is an end-to-end, production-grade SaaS platform engineered to streamline the job discovery, candidate profile alignment, application preparation, and pipeline tracking experience. Rather than blindly auto-applying or performing brittle headless scraping, the system prioritizes **correctness, data privacy, user consent, transparent matching rationale, and human-in-the-loop validation**.

---

## 2. Core Pillars & Guardrails

1. **Zero Hallucination Tolerance:** The AI agent never invents experience, employment gaps, education, or skills. All tailored resumes and application answers are strictly derived and fact-checked against verified candidate records.
2. **Authorized Integration Boundaries:** Discovery leverages open, authorized API connectors and public feeds (Greenhouse, Lever, Adzuna). Application submission occurs strictly through authorized ATS partner endpoints or via a structured **Manual Handoff Mode**. Headless scraping, CAPTCHA bypass, and credential cracking are strictly prohibited.
3. **Auditable State Transitions:** Every status change in an application (Discovered, Saved, Preparing, Ready to Submit, Submitted, Interviewing, Offer, Rejected) creates an immutable audit record capturing the actor (User, Agent, Webhook), reason, and payload diff.
4. **Human Confirmation of Consequences:** Legal attestations, background check declarations, salary commitments, and final submissions require direct human authorization.

---

## 3. User Personas

- **The Software Engineer:** Wants targeted recommendations with transparent breakdown of matching skills vs missing skills, tailored resume versions highlighting relevant experience, and clean tracking across multiple ATS platforms.
- **The Career Transitioner:** Needs gap identification, honest match confidence scoring, and structured preparation of cover letters highlighting transferable skills.

---

## 4. Key Functional Capabilities

### 4.1 Candidate Profile & Resume Management
- Ingest multiple resume versions (PDF, TXT, JSON).
- Extract skills, work history, education, and achievements.
- Maintain a single verified candidate factsheet (the Ground Truth).
- Set job search parameters (target titles, minimum salary, remote/hybrid preference, location filters).

### 4.2 Job Discovery & Ingestion
- Ingest listings from authorized source connectors.
- Normalize heterogeneous job schemas into a unified representation.
- Deduplicate listings across sources using company, title, and location fuzzy hashing.
- Health monitor on connectors to observe rate limits and response codes.

### 4.3 Transparent Fit & Match Engine
- Multi-factor match calculation:
  - Skill coverage (exact + semantic synonym matching).
  - Seniority and years of experience alignment.
  - Location and work mode compatibility.
  - Compensation expectation fit.
- Provide human-readable rationale: "Why this job matches" and "Identified gaps".

### 4.4 AI Application Packet Preparation
- Select the best baseline resume for the role.
- Generate a fact-checked tailored resume highlighting pertinent candidate history.
- Draft contextual cover letters tailored to company mission and role requirements.
- Assemble a ready-to-review packet containing resume, cover letter, and pre-filled answers to standard ATS questions.

### 4.5 Submission & Manual Handoff
- Direct Submission: For authorized ATS partner integrations with verifiable receipt confirmation.
- Manual Handoff: Generates a 1-click clipboard bundle, direct application portal link, and a pre-flight checklist for the user to submit in seconds without risking account flags.

### 4.6 Application Pipeline Tracking
- Unified visual board (Kanban & Table views).
- Status timeline with timestamped transitions.
- Interview calendar integration and reminder scheduling.

### 4.7 Email Intelligence & Notification Center
- Monitor inbound communications from recruiting teams.
- Detect interview requests, status inquiries, or rejection notices.
- Push high-priority, actionable notifications to the user dashboard.

---

## 5. Non-Functional Requirements

- **Security:** Industry-standard JWT authentication, Bcrypt/Argon2 password hashing, isolated credential vaults, CORS safeguards.
- **Performance:** Sub-100ms API response time for cached and indexed endpoints; asynchronous Celery queue for LLM calls and background discovery.
- **Maintainability:** Modular monolith with type safety across Python (FastAPI/Pydantic) and TypeScript (Next.js/React).
- **Auditability:** Complete structured logging and persistent audit logs for all agent actions.
