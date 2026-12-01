def test_upload_resume_and_parse(client, auth_headers):
    resume_text = """
    Alex Mercer
    Senior Software Engineer
    Summary: Experienced in Python, FastAPI, React, Docker, and PostgreSQL. Built scalable distributed systems on AWS.
    Experience:
    Acme Corp (2020 - Present): Scaled Kubernetes infrastructure and migrated REST APIs to GraphQL.
    """
    res = client.post(
        "/api/v1/resumes/upload",
        data={
            "raw_text": resume_text,
            "version_label": "Senior Backend 2026",
            "is_primary": "true"
        },
        headers=auth_headers
    )
    assert res.status_code == 201
    data = res.json()
    assert data["version_label"] == "Senior Backend 2026"
    assert data["is_primary"] is True
    assert "parsed_json" in data
    assert "Python" in data["parsed_json"]["extracted_skills"]
    assert "FastAPI" in data["parsed_json"]["extracted_skills"]
    assert "Docker" in data["parsed_json"]["extracted_skills"]

    resume_id = data["id"]

    # List resumes
    list_res = client.get("/api/v1/resumes", headers=auth_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 1

    # Get single resume
    single_res = client.get(f"/api/v1/resumes/{resume_id}", headers=auth_headers)
    assert single_res.status_code == 200
    assert single_res.json()["id"] == resume_id
