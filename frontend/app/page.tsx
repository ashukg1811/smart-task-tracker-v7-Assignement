"use client";

import React, { useEffect, useState } from "react";

interface Project {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  project_id: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
const STATUS = ["Todo", "In-Progress", "Done"];
const PRIORITY = ["Low", "Med", "High"];

export default function Page() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [form, setForm] = useState({ title: "", description: "", status: "Todo", priority: "Med" });
  const [intakeText, setIntakeText] = useState("");
  const [intakeSuggestion, setIntakeSuggestion] = useState<{ title: string; priority: string } | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/projects`).then(r => r.json()).then(setProjects);
  }, []);

  useEffect(() => {
    if (selectedProject !== null) {
      let url = `${API_BASE}/api/projects/${selectedProject}/tasks`;
      if (statusFilter) url += `?status=${statusFilter}`;
      fetch(url).then(r => r.json()).then(setTasks);
    }
  }, [selectedProject, statusFilter]);

  const handleCreateProject = async () => {
    const name = prompt("Project name?");
    if (!name) return;
    const res = await fetch(`${API_BASE}/api/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    const proj = await res.json();
    setProjects([...projects, proj]);
  };

  const handleEditProject = async (project: Project) => {
    const newName = prompt("Edit project name:", project.name);
    if (!newName || newName === project.name) return;
    const res = await fetch(`${API_BASE}/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName })
    });
    if (res.ok) {
      setProjects(projects.map(p => (p.id === project.id ? { ...p, name: newName } : p)));
    }
  };

  const handleCreateTask = async () => {
    if (!selectedProject) return alert("Select a project first");
    const res = await fetch(`${API_BASE}/api/projects/${selectedProject}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const task = await res.json();
    setTasks([...tasks, task]);
    setForm({ title: "", description: "", status: "Todo", priority: "Med" });
  };

  const handleIntake = async () => {
    if (!intakeText) return;
    const res = await fetch(`${API_BASE}/api/ai/intake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: intakeText })
    });
    const suggestion = await res.json();
    setIntakeSuggestion(suggestion);
    setForm(f => ({ ...f, title: suggestion.title, priority: suggestion.priority }));
  };

  return (
    <div className="grid gap-6 p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow-md rounded-lg p-4">
        <h2 className="text-xl font-bold mb-4">Projects</h2>
        <button 
          onClick={handleCreateProject} 
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          New Project
        </button>
        <ul className="mt-4 space-y-2">
          {projects.map(p => (
            <li key={p.id} className="flex items-center justify-between">
              <button 
                onClick={() => setSelectedProject(p.id)} 
                className={`px-4 py-2 rounded ${selectedProject === p.id ? 'bg-blue-100 font-bold' : 'hover:bg-gray-200'}`}
              >
                {p.name}
              </button>
              <button 
                onClick={() => handleEditProject(p)} 
                className="ml-4 text-sm text-blue-500 hover:underline"
              >
                Edit
              </button>
            </li>
          ))}
        </ul>
      </div>

      {selectedProject && (
        <div className="bg-white shadow-md rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Tasks</h2>
          <label className="block mb-2">Status Filter:</label>
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)} 
            className="border rounded px-3 py-2 mb-4"
          >
            <option value="">All</option>
            {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <ul className="space-y-2">
            {tasks.map(t => (
              <li key={t.id} className="p-4 border rounded">
                <strong>{t.title}</strong> [{t.status}] ({t.priority})<br />
                {t.description}
              </li>
            ))}
          </ul>

          <h3 className="text-lg font-bold mt-6">Create Task</h3>
          <input 
            placeholder="Title" 
            value={form.title} 
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} 
            className="border rounded px-3 py-2 mb-2 w-full"
          />
          <input 
            placeholder="Description" 
            value={form.description} 
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))} 
            className="border rounded px-3 py-2 mb-2 w-full"
          />
          <select 
            value={form.status} 
            onChange={e => setForm(f => ({ ...f, status: e.target.value }))} 
            className="border rounded px-3 py-2 mb-2 w-full"
          >
            {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select 
            value={form.priority} 
            onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} 
            className="border rounded px-3 py-2 mb-2 w-full"
          >
            {PRIORITY.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button 
            onClick={handleCreateTask} 
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Create
          </button>

          <h3 className="text-lg font-bold mt-6">Smart Intake</h3>
          <textarea 
            placeholder="Paste text here..." 
            value={intakeText} 
            onChange={e => setIntakeText(e.target.value)} 
            className="border rounded px-3 py-2 mb-2 w-full"
          />
          <button 
            onClick={handleIntake} 
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
          >
            Suggest
          </button>
          {intakeSuggestion && (
            <div className="mt-4 p-4 bg-gray-50 border rounded">
              <strong>Suggested Title:</strong> {intakeSuggestion.title}<br />
              <strong>Suggested Priority:</strong> {intakeSuggestion.priority}
            </div>
          )}
        </div>
      )}
    </div>
  );
}