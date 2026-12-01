def test_create_and_list_jobs(client):
    payload = {
        "source_type": "greenhouse",
        "source_url": "https://boards.greenhouse.io/stripe/jobs/12345",
        "title": "Senior Staff Backend Engineer",
        "company_name": "Stripe",
        "location": "San Francisco, CA",
        "is_remote": True,
        "employment_type": "Full-time",
        "salary_min": 180000,
        "salary_max": 240000,
        "currency": "USD",
        "description": "Looking for an engineer with 5+ years of experience in Python, FastAPI, PostgreSQL, and Docker.",
        "requirements": ["Python", "Distributed Systems", "SQL"]
    }
    create_res = client.post("/api/v1/jobs", json=payload)
    assert create_res.status_code == 201
    job_data = create_res.json()
    assert job_data["company_name"] == "Stripe"
    assert job_data["is_remote"] is True

    job_id = job_data["id"]

    # Search jobs
    search_res = client.get("/api/v1/jobs?q=Stripe&is_remote=true")
    assert search_res.status_code == 200
    search_data = search_res.json()
    assert search_data["total"] >= 1
    assert any(j["id"] == job_id for j in search_data["items"])

    # Get job details
    get_res = client.get(f"/api/v1/jobs/{job_id}")
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "Senior Staff Backend Engineer"
