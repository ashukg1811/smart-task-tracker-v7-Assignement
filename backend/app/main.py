import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from . import schemas

app = FastAPI(title="Smart Task Tracker API (Scaffold)", version="0.0.1")

# Global in-memory storage
projects = []
tasks = []
project_counter = 1
task_counter = 1

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in CORS_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/healthz")
def healthz():
    return {"ok": True}

# --- Stubs for candidate to implement ---
@app.get("/api/projects", response_model=List[schemas.ProjectRead])
def list_projects():
    return projects

@app.post("/api/projects", response_model=schemas.ProjectRead)
def create_project(body: schemas.ProjectCreate):
    global project_counter
    project = {"id": project_counter, "name": body.name}
    projects.append(project)
    project_counter += 1
    return project

@app.get("/api/projects/{project_id}/tasks", response_model=List[schemas.TaskRead])
def list_tasks(project_id: int, status: Optional[schemas.Status] = Query(None)):
    filtered = [t for t in tasks if t["project_id"] == project_id]
    if status:
        filtered = [t for t in filtered if t["status"] == status]
    return filtered

@app.post("/api/projects/{project_id}/tasks", response_model=schemas.TaskRead)
def create_task(project_id: int, body: schemas.TaskCreate):
    global task_counter
    if not any(p["id"] == project_id for p in projects):
        raise HTTPException(status_code=404, detail="Project not found")
    task = {
        "id": task_counter,
        "title": body.title,
        "description": body.description,
        "status": body.status,
        "priority": body.priority,
        "project_id": project_id
    }
    tasks.append(task)
    task_counter += 1
    return task

@app.patch("/api/tasks/{task_id}", response_model=schemas.TaskRead)
def update_task(task_id: int, body: schemas.TaskUpdate):
    for t in tasks:
        if t["id"] == task_id:
            if body.title is not None:
                t["title"] = body.title
            if body.description is not None:
                t["description"] = body.description
            if body.status is not None:
                t["status"] = body.status
            if body.priority is not None:
                t["priority"] = body.priority
            return t
    raise HTTPException(status_code=404, detail="Task not found")

@app.post("/api/ai/intake", response_model=schemas.AIIntakeResponse)
def ai_intake(body: schemas.AIIntakeRequest):
    # Deterministic fake adapter: simple rules
    text = body.input.strip()
    priority = "High" if "urgent" in text.lower() else "Med"
    title = text[:50] if len(text) > 0 else "Untitled"
    return {"title": title, "priority": priority}