# AI Job Hunting Agent — REST API Documentation

Base URL: `/api/v1`

All private endpoints require Bearer authentication:  
`Authorization: Bearer <access_token>`

---

## 1. Authentication (`/auth`)

### `POST /auth/register`
Creates a new candidate account.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "full_name": "Jane Doe"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "Jane Doe",
    "is_active": true
  }
  ```

### `POST /auth/login`
Authenticates user and returns JWT token.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "access_token": "eyJhbG...",
    "token_type": "bearer",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "Jane Doe"
    }
  }
  ```

### `GET /auth/me`
Retrieves currently authenticated user details.

---

## 2. Candidate Profile (`/profile`)

### `GET /profile`
Retrieves the candidate's verified profile factsheet.

### `PUT /profile`
Updates candidate profile factsheet (skills, target titles, target salary, remote preference).
- **Request Body:**
  ```json
  {
    "headline": "Staff Full Stack Engineer",
    "summary": "10+ years scaling distributed web services with Python and React.",
    "location": "San Francisco, CA",
    "target_roles": ["Staff Engineer", "Engineering Lead"],
    "target_salary_min": 180000,
    "target_salary_currency": "USD",
    "remote_preference": "remote",
    "skills": [
      {"name": "Python", "category": "Backend", "years": 8},
      {"name": "FastAPI", "category": "Backend", "years": 5},
      {"name": "React", "category": "Frontend", "years": 7},
      {"name": "PostgreSQL", "category": "Database", "years": 8}
    ],
    "experience_years": 10.0,
    "work_history": [],
    "education": [],
    "certifications": []
  }
  ```

---

## 3. Resume Management (`/resumes`)

### `GET /resumes`
Lists all candidate resumes.

### `POST /resumes/upload`
Uploads a resume file (multipart/form-data) or raw text.
- Parses skills and experiences.
- Saves record as master or tailored version.

### `GET /resumes/{id}`
Retrieves a specific resume with its parsed JSON content.

### `POST /resumes/{id}/set-primary`
Marks a specific resume as the active default for matching and applications.

---

## 4. Job Management (`/jobs`)

### `GET /jobs`
Lists job listings with filtering by search query, location, remote status, and source type.
- **Query Params:** `q`, `location`, `is_remote`, `source_type`, `limit`, `offset`.

### `POST /jobs`
Creates a manual or ingested job listing.

### `GET /jobs/{id}`
Returns job details along with the candidate's matching assessment (if evaluated).

---

## 5. Matching Engine (`/matches`)

### `GET /matches`
Returns recommended jobs ranked by computed match score (`overall_score` descending).

### `POST /matches/evaluate/{job_id}`
Triggers an immediate evaluation of the candidate's profile against the specified job listing.
- **Response (200 OK):**
  ```json
  {
    "id": "uuid",
    "job_id": "uuid",
    "overall_score": 88.5,
    "skill_match_score": 92.0,
    "experience_match_score": 85.0,
    "title_match_score": 90.0,
    "matching_skills": ["Python", "FastAPI", "PostgreSQL", "React"],
    "missing_skills": ["Kafka", "GraphQL"],
    "match_rationale": "Strong alignment with core backend stack and leadership expectations. Missing secondary distributed messaging tools."
  }
  ```

---

## 6. Applications Pipeline (`/applications`)

### `GET /applications`
Returns all tracked applications for the user with optional filter by `status`.

### `POST /applications`
Creates a new application entry for a job (default status `SAVED`).

### `GET /applications/{id}`
Retrieves application packet details, tailored resume, cover letter, and audit log history.

### `PATCH /applications/{id}/status`
Transitions application state.
- **Request Body:**
  ```json
  {
    "status": "READY_TO_SUBMIT",
    "reason": "Tailored resume and cover letter reviewed and approved by candidate."
  }
  ```

### `POST /applications/{id}/prepare-packet`
Generates the fact-checked application packet (tailored resume recommendations, cover letter draft, Q&A responses).

---

## 7. Notifications (`/notifications`)

### `GET /notifications`
Returns list of user notifications with unread count.

### `PATCH /notifications/{id}/read`
Marks a notification as read.

### `POST /notifications/mark-all-read`
Marks all user notifications as read.

---

## 8. Health & Telemetry (`/health`)

### `GET /health`
Returns system health, database connection status, and version.
