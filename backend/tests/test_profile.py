def test_get_and_update_profile(client, auth_headers):
    # Fetch initial profile
    get_res = client.get("/api/v1/profile", headers=auth_headers)
    assert get_res.status_code == 200
    init_data = get_res.json()
    assert init_data["remote_preference"] == "any"

    # Update profile factsheet
    update_payload = {
        "headline": "Lead Backend Architect",
        "summary": "Proven track record designing high-throughput distributed architectures.",
        "location": "Seattle, WA",
        "target_roles": ["Backend Architect", "Principal Engineer"],
        "target_salary_min": 190000,
        "target_salary_currency": "USD",
        "remote_preference": "remote",
        "skills": [
            {"name": "Python", "category": "Backend", "years": 8},
            {"name": "FastAPI", "category": "Backend", "years": 4},
            {"name": "PostgreSQL", "category": "Database", "years": 7},
            {"name": "Docker", "category": "DevOps", "years": 6}
        ],
        "experience_years": 8.5
    }
    put_res = client.put("/api/v1/profile", json=update_payload, headers=auth_headers)
    assert put_res.status_code == 200
    updated = put_res.json()
    assert updated["headline"] == "Lead Backend Architect"
    assert updated["experience_years"] == 8.5
    assert len(updated["skills"]) == 4
    assert updated["remote_preference"] == "remote"
