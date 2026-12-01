# AI Job Hunting Agent — Integration & Automation Rules

## 1. Principles of Integration Integrity

Automating interactions with third-party job boards and applicant tracking systems (ATS) carries significant ethical, legal, and operational risks. This system enforces strict operational constraints:

1. **Explicit Separation of Discovery and Submission**:
   - Job Discovery searches, reads, and indexes publicly accessible job opportunities.
   - Application Submission interacts with private application endpoints on behalf of a job seeker.
   - Under no circumstances does the discovery connector grant implicit permission to submit an application.
2. **Strict Prohibition on Unauthorized Scraping**:
   - No headless browser bots attempting to bypass Cloudflare, DataDome, or CAPTCHA challenges.
   - No session hijacking or reverse-engineering of private mobile endpoints.
   - Ingestion is limited to open RSS feeds, public ATS boards (e.g. Greenhouse API, Lever Postings API), and authorized partner platforms.
3. **Fact-Checked Submissions Only**:
   - The AI agent will never invent skills, previous titles, dates of employment, or degree qualifications.
   - If a job questionnaire asks a question with no ground-truth fact in the candidate factsheet (e.g. "Do you hold an active TS/SCI clearance?"), the packet flags the question as `UNVERIFIED_REQUIRING_USER_INPUT` and halts automated progression.
4. **Manual Handoff as First-Class Citizen**:
   - For 95%+ of standard job applications that lack an official partner API, the system provides a **Manual Handoff Packet**:
     - Direct verified URL to the exact application form.
     - 1-click clipboard buttons for tailored cover letters and answers.
     - Tailored PDF resume download.
     - Submission checklist and verification button.

## 2. Source Connectors

### 2.1 Greenhouse Public Board Connector
- **Type**: Authorized Public JSON API
- **Endpoint**: `https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs`
- **Scope**: Discovery only. Read-only public listing data.
- **Rate Limit**: Conservative 1 request / 2 seconds with exponential backoff.

### 2.2 Lever Public Postings Connector
- **Type**: Authorized Public JSON API
- **Endpoint**: `https://api.lever.co/v0/postings/{site_name}`
- **Scope**: Discovery only. Read-only public listing data.

### 2.3 Adzuna API Connector
- **Type**: Authenticated Developer API
- **Endpoint**: `https://api.adzuna.com/v1/api/jobs/...`
- **Scope**: Discovery only. Requires API Key.

### 2.4 Manual / Custom Ingestion
- Allows users to paste any job listing URL and description directly into the dashboard for parsing, matching, and preparation.

## 3. Email Integration Architecture

- **Scope**: Read-only access to recruitment threads (`https://www.googleapis.com/auth/gmail.readonly` or equivalent).
- **Targeting**: Filters specifically on candidate application domains or ATS emails (e.g. `@greenhouse.io`, `@lever.co`, `@myworkday.com`).
- **Processing**: Extracts subject lines and bodies, strips PII, and invokes structured classification to update application status (e.g. `INTERVIEWING`, `REJECTED`).
