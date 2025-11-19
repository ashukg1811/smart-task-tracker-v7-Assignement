import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_create_project_and_task_happy():
    # Happy path: create project, create task
    resp = client.post("/api/projects", json={"name": "Test Project"})
    assert resp.status_code == 200
    project = resp.json()
    resp = client.post(f"/api/projects/{project['id']}/tasks", json={"title": "Task 1", "priority": "High", "status": "Todo"})
    assert resp.status_code == 200
    task = resp.json()
    assert task["title"] == "Task 1"
    assert task["priority"] == "High"
    assert task["status"] == "Todo"
    assert task["project_id"] == project["id"]

def test_create_task_error():
    # Error path: create task for non-existent project
    resp = client.post(f"/api/projects/999/tasks", json={"title": "Should Fail", "priority": "Low", "status": "Todo"})
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Project not found"
