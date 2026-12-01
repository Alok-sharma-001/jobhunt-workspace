# AI Job Hunting Agent — Testing Strategy & Verification Plan

## 1. Testing Philosophy

In accordance with Section 7 of the PRD:
1. Write unit tests for business logic.
2. Write integration tests for database and service interactions.
3. Write end-to-end tests for critical user workflows.
4. Test error handling and invalid inputs.
5. Test authorization boundaries.
6. Test database migrations.
7. Test background-worker failures.
8. Test duplicate-prevention logic.
9. Test application state transitions.
10. Test unsupported integration behavior.

**Rule**: Never claim tests passed unless they were actually executed and their output verified.

## 2. Test Execution Commands

### Backend Pytest Suite
```bash
# Run all unit and integration tests with coverage
pytest -v --cov=app tests/

# Run targeted test suites
pytest -v tests/test_auth.py
pytest -v tests/test_profile.py
pytest -v tests/test_resumes.py
pytest -v tests/test_jobs.py
pytest -v tests/test_matching.py
pytest -v tests/test_applications.py
pytest -v tests/test_health.py
```

### Frontend Verification
```bash
cd frontend
npm run lint
npm run build
```

## 3. Test Fixture Strategy

- **Database**: Pytest uses an isolated SQLite in-memory or PostgreSQL test database with clean table recreation per session or transaction rollback per test.
- **Authentication**: `auth_headers` fixture generates valid JWT tokens for standard test users.
- **Mocks**: External network requests (LLM API, Greenhouse API) are cleanly mocked with deterministic response fixtures.
