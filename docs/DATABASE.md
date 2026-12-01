# AI Job Hunting Agent — Database Architecture & Schema Specification

## 1. Overview

The persistent store is PostgreSQL 16 managed via SQLAlchemy 2.0 ORM and Alembic schema migrations. Foreign keys enforce referential integrity with cascading deletes where appropriate. Comprehensive indexes are placed on lookups and foreign keys.

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : "has one"
    USERS ||--o{ RESUME_DOCUMENTS : "owns"
    USERS ||--o{ JOB_MATCHES : "receives"
    USERS ||--o{ APPLICATIONS : "tracks"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ INTEGRATIONS : "configures"

    JOB_LISTINGS ||--o{ JOB_MATCHES : "evaluated in"
    JOB_LISTINGS ||--o{ APPLICATIONS : "applied to"

    APPLICATIONS ||--o{ APPLICATION_AUDIT_LOGS : "logs"
    APPLICATIONS ||--o| RESUME_DOCUMENTS : "tailored resume"
```

## 3. Detailed Entity Schemas

### 3.1 `users`
Represents the authenticated account holder.
- `id` (UUID, Primary Key, default gen_random_uuid)
- `email` (VARCHAR(255), Unique, Indexed, Not Null)
- `hashed_password` (VARCHAR(255), Not Null)
- `full_name` (VARCHAR(255), Not Null)
- `is_active` (BOOLEAN, Default True, Not Null)
- `is_verified` (BOOLEAN, Default False, Not Null)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())
- `updated_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.2 `candidate_profiles`
The ground-truth verified candidate profile against which all AI actions are fact-checked.
- `id` (UUID, Primary Key)
- `user_id` (UUID, Unique FK -> `users.id` ON DELETE CASCADE)
- `headline` (VARCHAR(255), Nullable)
- `summary` (TEXT, Nullable)
- `location` (VARCHAR(255), Nullable)
- `target_roles` (JSONB, Default `[]`) — Array of strings (e.g. `["Senior Full Stack Engineer", "Staff Backend Engineer"]`)
- `target_salary_min` (NUMERIC(12, 2), Nullable)
- `target_salary_currency` (VARCHAR(3), Default 'USD')
- `remote_preference` (VARCHAR(20), Default 'any') — `remote`, `hybrid`, `onsite`, `any`
- `skills` (JSONB, Default `[]`) — Array of verified skill objects `{ "name": "Python", "category": "Backend", "years": 5 }`
- `experience_years` (NUMERIC(4, 1), Default 0.0)
- `work_history` (JSONB, Default `[]`) — Array of verified job roles `{ "company": "Acme", "role": "Lead Eng", "start": "2021", "end": "2024", "highlights": [...] }`
- `education` (JSONB, Default `[]`)
- `certifications` (JSONB, Default `[]`)
- `updated_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.3 `resumes`
Stores candidate resumes (both uploaded master resumes and role-tailored resumes).
- `id` (UUID, Primary Key)
- `user_id` (UUID, FK -> `users.id` ON DELETE CASCADE)
- `file_name` (VARCHAR(255), Not Null)
- `file_path` (VARCHAR(512), Nullable)
- `raw_text` (TEXT, Not Null)
- `parsed_json` (JSONB, Nullable)
- `version_label` (VARCHAR(100), Default 'Master')
- `is_primary` (BOOLEAN, Default False)
- `is_tailored` (BOOLEAN, Default False)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.4 `jobs`
Stores normalized job postings ingested from all authorized sources.
- `id` (UUID, Primary Key)
- `external_id` (VARCHAR(255), Nullable)
- `source_type` (VARCHAR(50), Not Null, Indexed) — `greenhouse`, `lever`, `adzuna`, `manual`, etc.
- `source_url` (TEXT, Not Null)
- `title` (VARCHAR(255), Not Null, Indexed)
- `company_name` (VARCHAR(255), Not Null, Indexed)
- `location` (VARCHAR(255), Nullable)
- `is_remote` (BOOLEAN, Default False)
- `employment_type` (VARCHAR(50), Default 'Full-time')
- `salary_min` (NUMERIC(12, 2), Nullable)
- `salary_max` (NUMERIC(12, 2), Nullable)
- `currency` (VARCHAR(3), Default 'USD')
- `description` (TEXT, Not Null)
- `requirements` (JSONB, Default `[]`)
- `discovered_at` (TIMESTAMP WITH TIME ZONE, Default now())
- `is_active` (BOOLEAN, Default True)
- `raw_payload` (JSONB, Nullable)

### 3.5 `job_matches`
Computed fit score between a candidate profile and a job listing.
- `id` (UUID, Primary Key)
- `job_id` (UUID, FK -> `jobs.id` ON DELETE CASCADE)
- `user_id` (UUID, FK -> `users.id` ON DELETE CASCADE)
- `overall_score` (FLOAT, Not Null) — 0.0 to 100.0
- `skill_match_score` (FLOAT, Not Null)
- `experience_match_score` (FLOAT, Not Null)
- `title_match_score` (FLOAT, Not Null)
- `matching_skills` (JSONB, Default `[]`)
- `missing_skills` (JSONB, Default `[]`)
- `match_rationale` (TEXT, Not Null)
- `assessed_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.6 `applications`
Application pipeline tracking.
- `id` (UUID, Primary Key)
- `user_id` (UUID, FK -> `users.id` ON DELETE CASCADE)
- `job_id` (UUID, FK -> `jobs.id` ON DELETE CASCADE)
- `status` (VARCHAR(50), Not Null, Default 'SAVED') — `DISCOVERED`, `SAVED`, `PREPARING`, `READY_TO_SUBMIT`, `SUBMITTED`, `INTERVIEWING`, `OFFER`, `REJECTED`, `WITHDRAWN`
- `submission_type` (VARCHAR(50), Default 'MANUAL_HANDOFF') — `MANUAL_HANDOFF`, `DIRECT_API`
- `tailored_resume_id` (UUID, FK -> `resumes.id`, Nullable)
- `cover_letter` (TEXT, Nullable)
- `submission_packet` (JSONB, Nullable) — Fact-checked Q&A answers, portfolio links, tailored notes
- `submitted_at` (TIMESTAMP WITH TIME ZONE, Nullable)
- `notes` (TEXT, Nullable)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())
- `updated_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.7 `application_audit_logs`
Immutable audit log of all application status modifications.
- `id` (UUID, Primary Key)
- `application_id` (UUID, FK -> `applications.id` ON DELETE CASCADE)
- `from_status` (VARCHAR(50), Nullable)
- `to_status` (VARCHAR(50), Not Null)
- `actor_type` (VARCHAR(20), Not Null) — `USER`, `AGENT`, `WEBHOOK`
- `reason` (TEXT, Not Null)
- `metadata` (JSONB, Nullable)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.8 `notifications`
Actionable notifications delivered to user.
- `id` (UUID, Primary Key)
- `user_id` (UUID, FK -> `users.id` ON DELETE CASCADE)
- `title` (VARCHAR(255), Not Null)
- `message` (TEXT, Not Null)
- `level` (VARCHAR(20), Default 'INFO') — `INFO`, `SUCCESS`, `WARNING`, `ACTION_REQUIRED`
- `category` (VARCHAR(50), Default 'JOB_MATCH')
- `is_read` (BOOLEAN, Default False)
- `action_url` (VARCHAR(512), Nullable)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())

### 3.9 `integrations`
Encrypted records of connected source tools, email inboxes, and external ATS platforms.
- `id` (UUID, Primary Key)
- `user_id` (UUID, FK -> `users.id` ON DELETE CASCADE)
- `provider` (VARCHAR(50), Not Null)
- `status` (VARCHAR(30), Default 'CONFIGURED')
- `scopes` (JSONB, Default `[]`)
- `metadata` (JSONB, Nullable)
- `last_synced_at` (TIMESTAMP WITH TIME ZONE, Nullable)
- `created_at` (TIMESTAMP WITH TIME ZONE, Default now())
