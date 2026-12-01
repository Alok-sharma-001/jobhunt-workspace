import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from datetime import datetime, timezone
from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.models.profile import CandidateProfile
from app.models.resume import ResumeDocument
from app.models.job import JobListing
from app.models.match import JobMatch
from app.models.application import Application, ApplicationAuditLog
from app.models.notification import Notification
from app.services.auth_service import AuthService
from app.services.matching_service import MatchingService
from app.services.application_service import ApplicationService


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).filter(User.email == "candidate@example.com").first():
        print("Database already contains seed candidate.")
        db.close()
        return

    print("Seeding database with verified development fixtures...")

    # 1. Candidate User
    user = User(
        email="candidate@example.com",
        hashed_password=AuthService.hash_password("Password123!"),
        full_name="Alex Mercer",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.flush()

    # 2. Candidate Profile
    verified_skills = [
        {"name": "Python", "category": "Backend", "years": 8.0},
        {"name": "FastAPI", "category": "Backend", "years": 5.0},
        {"name": "React", "category": "Frontend", "years": 6.0},
        {"name": "TypeScript", "category": "Frontend", "years": 5.0},
        {"name": "PostgreSQL", "category": "Database", "years": 7.0},
        {"name": "Docker", "category": "DevOps", "years": 6.0},
        {"name": "Redis", "category": "Database", "years": 5.0},
        {"name": "Kubernetes", "category": "DevOps", "years": 4.0},
        {"name": "AWS", "category": "Cloud", "years": 6.0},
        {"name": "REST", "category": "Architecture", "years": 8.0},
        {"name": "GraphQL", "category": "Architecture", "years": 3.0},
    ]

    profile = CandidateProfile(
        user_id=user.id,
        headline="Staff Full Stack & Systems Engineer",
        summary="Senior engineering leader with 8+ years architecting resilient distributed systems and responsive React web applications.",
        location="San Francisco, CA",
        target_roles=["Senior Full Stack Engineer", "Staff Backend Engineer", "Principal Software Engineer"],
        target_salary_min=185000.0,
        target_salary_currency="USD",
        remote_preference="remote",
        skills=verified_skills,
        experience_years=8.0,
        work_history=[
            {
                "company": "Apex Distributed Networks",
                "role": "Staff Software Engineer",
                "start": "2021",
                "end": "Present",
                "highlights": [
                    "Engineered asynchronous processing pipeline with FastAPI and Redis handling 50k req/sec.",
                    "Led database partitioning migration across 12 PostgreSQL shards."
                ]
            },
            {
                "company": "CloudScale Systems",
                "role": "Senior Full Stack Engineer",
                "start": "2018",
                "end": "2021",
                "highlights": [
                    "Architected unified Next.js dashboard used by 120k active customers.",
                    "Built secure OAuth microservice with zero downtime."
                ]
            }
        ],
        education=[
            {"institution": "University of California, Berkeley", "degree": "B.S. in Computer Science", "year": "2018"}
        ],
        certifications=[
            {"name": "AWS Certified Solutions Architect — Professional", "year": "2023"}
        ]
    )
    db.add(profile)

    # 3. Master Resume
    resume = ResumeDocument(
        user_id=user.id,
        file_name="Alex_Mercer_Staff_FullStack_2026.pdf",
        raw_text="""Alex Mercer | San Francisco, CA | candidate@example.com
Staff Full Stack & Systems Engineer
Summary: 8+ years building distributed backend platforms and scalable web applications using Python, FastAPI, React, TypeScript, PostgreSQL, and Docker.
Experience:
Apex Distributed Networks (Staff Engineer, 2021-Present): Designed high-throughput microservices in Python & FastAPI.
CloudScale Systems (Senior Engineer, 2018-2021): Led frontend and API design for cloud monitoring platform with React and Node.js.
Skills: Python, FastAPI, React, TypeScript, PostgreSQL, Docker, Redis, Kubernetes, AWS, GraphQL, REST, CI/CD.""",
        parsed_json={
            "extracted_skills": ["Python", "FastAPI", "React", "TypeScript", "PostgreSQL", "Docker", "Redis", "Kubernetes", "AWS", "GraphQL", "REST"],
            "word_count": 85,
            "character_count": 612
        },
        version_label="Master 2026",
        is_primary=True,
        is_tailored=False
    )
    db.add(resume)

    # 4. Normalized Job Listings
    jobs = [
        JobListing(
            external_id="gh-databricks-401",
            source_type="greenhouse",
            source_url="https://boards.greenhouse.io/databricks/jobs/401",
            title="Senior Full Stack Engineer — Cloud Platforms",
            company_name="Databricks",
            location="San Francisco, CA (Remote Eligible)",
            is_remote=True,
            employment_type="Full-time",
            salary_min=190000.0,
            salary_max=245000.0,
            currency="USD",
            description="We are seeking a Senior Full Stack Engineer with 6+ years experience to build next-generation data workspace UI and backend APIs using Python, FastAPI, React, and TypeScript.",
            requirements=["Python", "FastAPI", "React", "TypeScript", "PostgreSQL", "Docker"]
        ),
        JobListing(
            external_id="lever-stripe-882",
            source_type="lever",
            source_url="https://jobs.lever.co/stripe/882",
            title="Staff Backend Systems Engineer",
            company_name="Stripe",
            location="Remote, US",
            is_remote=True,
            employment_type="Full-time",
            salary_min=210000.0,
            salary_max=275000.0,
            currency="USD",
            description="Stripe is hiring a Staff Backend Systems Engineer with 8+ years experience to scale core financial ledger services. Deep mastery of Python, PostgreSQL, Redis, and high-concurrency systems is required.",
            requirements=["Python", "PostgreSQL", "Redis", "Distributed Systems", "Docker"]
        ),
        JobListing(
            external_id="manual-google-109",
            source_type="manual",
            source_url="https://careers.google.com/jobs/results/109",
            title="Staff Software Engineer — Cloud Infrastructure",
            company_name="Google",
            location="Mountain View, CA",
            is_remote=False,
            employment_type="Full-time",
            salary_min=225000.0,
            salary_max=310000.0,
            currency="USD",
            description="Seeking a Staff Software Engineer with 8+ years experience in distributed cloud infrastructure, Kubernetes, and systems architecture.",
            requirements=["Kubernetes", "Distributed Systems", "Cloud Architecture"]
        ),
        JobListing(
            external_id="gh-vercel-204",
            source_type="greenhouse",
            source_url="https://boards.greenhouse.io/vercel/jobs/204",
            title="Senior Frontend Platform Engineer",
            company_name="Vercel",
            location="Remote",
            is_remote=True,
            employment_type="Full-time",
            salary_min=180000.0,
            salary_max=230000.0,
            currency="USD",
            description="Join Vercel to build the future of the web with Next.js, React, and TypeScript. Experience optimizing web vitals and edge runtimes required.",
            requirements=["React", "Next.js", "TypeScript", "Tailwind"]
        ),
    ]
    for j in jobs:
        db.add(j)
    db.commit()

    # 5. Evaluate matches
    for j in jobs:
        MatchingService.evaluate_match(db, user.id, j.id)

    # 6. Pipeline Applications
    app1 = Application(
        user_id=user.id,
        job_id=jobs[0].id,  # Databricks
        status="SAVED",
        submission_type="MANUAL_HANDOFF",
        notes="High match role identified via Greenhouse connector",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(app1)
    db.flush()
    db.add(ApplicationAuditLog(
        application_id=app1.id,
        from_status=None,
        to_status="SAVED",
        actor_type="USER",
        reason="Saved listing from recommendations",
        created_at=datetime.now(timezone.utc)
    ))

    app2 = Application(
        user_id=user.id,
        job_id=jobs[1].id,  # Stripe
        status="SAVED",
        submission_type="MANUAL_HANDOFF",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(app2)
    db.flush()
    db.add(ApplicationAuditLog(
        application_id=app2.id,
        from_status=None,
        to_status="SAVED",
        actor_type="USER",
        reason="Saved listing from discovery",
        created_at=datetime.now(timezone.utc)
    ))

    # Prepare packet for app2
    ApplicationService.prepare_application_packet(db, user.id, app2.id)

    # Transition app2 to SUBMITTED
    ApplicationService.update_status(
        db, user.id, app2.id,
        data=type("Update", (), {"status": "SUBMITTED", "reason": "Completed verified manual handoff submission on Stripe portal", "notes": "Submitted with tailored cover letter"})(),
        actor_type="USER"
    )

    db.commit()
    print("Database seeding completed successfully!")
    db.close()


if __name__ == "__main__":
    seed()
