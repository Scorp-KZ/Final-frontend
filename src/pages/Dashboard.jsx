import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, tasks: 0, tags: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const [projects, tasks, tags] = await Promise.all([
          apiRequest("/api/projects"),
          apiRequest("/api/tasks"),
          apiRequest("/api/tags"),
        ]);
        setStats({ projects: projects.count || projects.data?.length || 0, tasks: tasks.count || tasks.data?.length || 0, tags: tags.count || tags.data?.length || 0 });
      } catch (err) {
        setError(err.message);
      }
    }
    loadStats();
  }, []);

  return (
    <section className="page-card">
      <p className="eyebrow">Дашборды</p>
      <h1>Панель управления</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="stats-grid">
        <Link to="/projects" className="stat-card"><span>{stats.projects}</span><p>Проекты</p></Link>
        <Link to="/tasks" className="stat-card"><span>{stats.tasks}</span><p>Задачи</p></Link>
        <Link to="/tags" className="stat-card"><span>{stats.tags}</span><p>Теги</p></Link>
      </div>
    </section>
  );
}

export default Dashboard;
