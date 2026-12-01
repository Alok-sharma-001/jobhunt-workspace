def test_matching_engine_evaluation(client, auth_headers):
    # 1. Update candidate profile with verified skills
    client.put(
        "/api/v1/profile",
        json={
            "headline": "Senior Full Stack Engineer",
            "target_roles": ["Senior Full Stack Engineer", "Backend Engineer"],
            "skills": [
                {"name": "Python", "category": "Backend", "years": 6},
                {"name": "FastAPI", "category": "Backend", "years": 4},
                {"name": "React", "category": "Frontend", "years": 5},
                {"name": "PostgreSQL", "category": "Database", "years": 5}
            ],
            "experience_years": 6.0
        },
        headers=auth_headers
    )

    # 2. Create high-match job
    job_res = client.post(
        "/api/v1/jobs",
        json={
            "source_type": "lever",
            "source_url": "https://jobs.lever.co/databricks/101",
            "title": "Senior Full Stack Engineer",
            "company_name": "Databricks",
            "location": "Remote",
            "is_remote": True,
            "description": "Requires 5+ years experience building cloud applications with Python, FastAPI, React, and Kubernetes.",
            "requirements": ["Python", "FastAPI", "React", "Kubernetes"]
        }
    )
    job_id = job_res.json()["id"]

    # 3. Evaluate match
    match_res = client.post(f"/api/v1/matches/evaluate/{job_id}", headers=auth_headers)
    assert match_res.status_code == 200
    match_data = match_res.json()

    assert match_data["overall_score"] > 70.0
    assert "Python" in match_data["matching_skills"]
    assert "FastAPI" in match_data["matching_skills"]
    assert "Kubernetes" in match_data["missing_skills"]
    assert len(match_data["match_rationale"]) > 10

    # 4. Fetch list of user recommendations
    rec_res = client.get("/api/v1/matches", headers=auth_headers)
    assert rec_res.status_code == 200
    assert len(rec_res.json()) >= 1
