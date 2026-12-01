import re
from typing import List, Dict, Any, Tuple
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.job import JobListing
from app.models.profile import CandidateProfile
from app.models.match import JobMatch
from app.models.user import User


class MatchingService:
    @staticmethod
    def extract_required_skills_from_job(job: JobListing) -> List[str]:
        """Extracts technical skill requirements mentioned in requirements or description."""
        combined_text = f"{job.title} {job.description} {' '.join(job.requirements)}"
        known_keywords = [
            "Python", "FastAPI", "Django", "Flask", "JavaScript", "TypeScript",
            "React", "Next.js", "Vue", "Node.js", "PostgreSQL", "MySQL",
            "Redis", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git",
            "GraphQL", "REST", "CI/CD", "Linux", "Tailwind", "Java", "Go",
            "Golang", "C++", "Rust", "SQL", "MongoDB", "Celery", "Kafka",
            "Pandas", "NumPy", "TensorFlow", "PyTorch", "Microservices"
        ]
        found = set()
        for kw in known_keywords:
            pattern = r'\b' + re.escape(kw) + r'\b'
            if re.search(pattern, combined_text, re.IGNORECASE):
                found.add(kw)
        return sorted(list(found))

    @staticmethod
    def extract_experience_required(description: str) -> float:
        """Heuristic extractor for required years of experience."""
        match = re.search(r'(\d+)\+?\s*(?:-\s*\d+)?\s*years?(?:\s*of)?\s*experience', description, re.IGNORECASE)
        if match:
            return float(match.group(1))
        return 2.0  # default assumption if unspecified

    @staticmethod
    def calculate_title_match(target_roles: List[str], candidate_headline: str, job_title: str) -> float:
        clean_job = set(re.findall(r'\w+', job_title.lower()))
        if not clean_job:
            return 50.0

        best_score = 0.0
        candidates_to_check = target_roles.copy()
        if candidate_headline:
            candidates_to_check.append(candidate_headline)

        if not candidates_to_check:
            return 60.0

        for target in candidates_to_check:
            clean_target = set(re.findall(r'\w+', target.lower()))
            if not clean_target:
                continue
            overlap = clean_target.intersection(clean_job)
            score = (len(overlap) / max(len(clean_target), len(clean_job))) * 100.0
            if score > best_score:
                best_score = score

        return min(100.0, max(best_score, 40.0 if any(w in clean_job for w in ["engineer", "developer"]) else 20.0))

    @staticmethod
    def evaluate_match(db: Session, user_id: str, job_id: str) -> JobMatch:
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
        job = db.query(JobListing).filter(JobListing.id == job_id).first()

        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job listing not found.")
        if not profile:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate profile not found.")

        # 1. Candidate skills
        candidate_skills = set()
        for s in profile.skills:
            if isinstance(s, dict) and "name" in s:
                candidate_skills.add(s["name"].lower())
            elif isinstance(s, str):
                candidate_skills.add(s.lower())

        # 2. Required skills from job
        job_skills = MatchingService.extract_required_skills_from_job(job)
        job_skills_lower = {s.lower(): s for s in job_skills}

        matching = []
        missing = []
        for s_lower, original_name in job_skills_lower.items():
            if s_lower in candidate_skills:
                matching.append(original_name)
            else:
                missing.append(original_name)

        if job_skills:
            skill_score = (len(matching) / len(job_skills)) * 100.0
        else:
            skill_score = 75.0

        # 3. Title match
        title_score = MatchingService.calculate_title_match(
            profile.target_roles,
            profile.headline or "",
            job.title
        )

        # 4. Experience match
        exp_required = MatchingService.extract_experience_required(job.description)
        cand_exp = profile.experience_years or 1.0
        if cand_exp >= exp_required:
            exp_score = 100.0
        else:
            exp_score = max(40.0, (cand_exp / max(1.0, exp_required)) * 100.0)

        # 5. Overall weighted score
        overall_score = round(0.45 * skill_score + 0.30 * title_score + 0.25 * exp_score, 1)

        # 6. Rationale generation
        reasons = []
        if overall_score >= 80:
            reasons.append(f"Strong overall alignment ({overall_score}% match).")
        elif overall_score >= 60:
            reasons.append(f"Moderate match ({overall_score}% match) with transferable capabilities.")
        else:
            reasons.append(f"Low direct alignment ({overall_score}% match).")

        if matching:
            reasons.append(f"Candidate verified in key requirements: {', '.join(matching[:4])}.")
        if missing:
            reasons.append(f"Gaps identified in requested skills: {', '.join(missing[:4])}.")
        if cand_exp >= exp_required:
            reasons.append(f"Experience level satisfies role requirement ({cand_exp}y vs ~{exp_required}y requested).")
        else:
            reasons.append(f"Role seeks ~{exp_required} years experience (candidate profile records {cand_exp}y).")

        rationale = " ".join(reasons)

        # Update or create JobMatch
        match_record = db.query(JobMatch).filter(
            JobMatch.user_id == user_id,
            JobMatch.job_id == job_id
        ).first()

        if not match_record:
            match_record = JobMatch(
                user_id=user_id,
                job_id=job_id,
                overall_score=overall_score,
                skill_match_score=round(skill_score, 1),
                experience_match_score=round(exp_score, 1),
                title_match_score=round(title_score, 1),
                matching_skills=matching,
                missing_skills=missing,
                match_rationale=rationale,
                assessed_at=datetime.now(timezone.utc)
            )
            db.add(match_record)
        else:
            match_record.overall_score = overall_score
            match_record.skill_match_score = round(skill_score, 1)
            match_record.experience_match_score = round(exp_score, 1)
            match_record.title_match_score = round(title_score, 1)
            match_record.matching_skills = matching
            match_record.missing_skills = missing
            match_record.match_rationale = rationale
            match_record.assessed_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(match_record)
        return match_record

    @staticmethod
    def get_user_matches(db: Session, user_id: str, limit: int = 50) -> List[JobMatch]:
        return db.query(JobMatch).filter(
            JobMatch.user_id == user_id
        ).order_by(JobMatch.overall_score.desc()).limit(limit).all()
