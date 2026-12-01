def test_application_lifecycle_and_audit(client, auth_headers):
    # 1. Setup profile and job
    client.put(
        "/api/v1/profile",
        json={
            "headline": "Staff Engineer",
            "target_roles": ["Staff Engineer"],
            "skills": [{"name": "Python", "category": "Backend", "years": 8}],
            "experience_years": 8.0,
            "remote_preference": "remote"
        },
        headers=auth_headers
    )

    job_res = client.post(
        "/api/v1/jobs",
        json={
            "source_type": "manual",
            "source_url": "https://careers.google.com/jobs/results/999",
            "title": "Staff Software Engineer",
            "company_name": "Google",
            "description": "Seeking Staff Software Engineer with 8+ years experience in Python and distributed systems."
        }
    )
    job_id = job_res.json()["id"]

    # 2. Add application (initial status SAVED)
    app_res = client.post(
        "/api/v1/applications",
        json={"job_id": job_id, "submission_type": "MANUAL_HANDOFF", "notes": "Referred by mentor"},
        headers=auth_headers
    )
    assert app_res.status_code == 201
    app_data = app_res.json()
    assert app_data["status"] == "SAVED"
    assert app_data["submission_type"] == "MANUAL_HANDOFF"
    app_id = app_data["id"]

    # 3. Duplicate prevention test
    dup_res = client.post(
        "/api/v1/applications",
        json={"job_id": job_id},
        headers=auth_headers
    )
    assert dup_res.status_code == 400

    # 4. Prepare application packet (transitions to READY_TO_SUBMIT)
    prep_res = client.post(f"/api/v1/applications/{app_id}/prepare-packet", headers=auth_headers)
    assert prep_res.status_code == 200
    prep_data = prep_res.json()
    assert prep_data["status"] == "READY_TO_SUBMIT"
    assert "Dear Hiring Team at Google" in prep_data["cover_letter"]
    assert prep_data["submission_packet"]["verified_answers"]["authorized_to_work"].startswith("Yes")

    # 5. Transition to SUBMITTED
    sub_res = client.patch(
        f"/api/v1/applications/{app_id}/status",
        json={"status": "SUBMITTED", "reason": "Completed manual submission through Google careers portal"},
        headers=auth_headers
    )
    assert sub_res.status_code == 200
    assert sub_res.json()["status"] == "SUBMITTED"
    assert sub_res.json()["submitted_at"] is not None

    # 6. Verify audit logs
    get_res = client.get(f"/api/v1/applications/{app_id}", headers=auth_headers)
    assert get_res.status_code == 200
    logs = get_res.json()["audit_logs"]
    assert len(logs) >= 3  # SAVED, READY_TO_SUBMIT, SUBMITTED
    statuses_logged = [l["to_status"] for l in logs]
    assert "SAVED" in statuses_logged
    assert "READY_TO_SUBMIT" in statuses_logged
    assert "SUBMITTED" in statuses_logged

    # 7. Check notification generated
    notif_res = client.get("/api/v1/notifications", headers=auth_headers)
    assert notif_res.status_code == 200
    notifs = notif_res.json()
    assert len(notifs) >= 1
