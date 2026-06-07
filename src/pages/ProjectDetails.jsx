import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import StatusBadge from "../components/StatusBadge";

function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProject() {
      try {
        const [projectRes, taskRes] = await Promise.all([apiRequest(`/api/projects/${id}`), apiRequest("/api/tasks")]);
        setProject(projectRes.data);
        setTasks((taskRes.data || []).filter(task => task.project?._id === id || task.project === id));
      } catch (err) {
        setError(err.message);
      }
    }
    loadProject();
  }, [id]);

  if (error) return <section className="page-card"><div className="alert error">{error}</div></section>;
  if (!project) return <section className="page-card">Загрузка проекта...</section>;

  return (
    <section className="page-card">
      <Link to="/projects" className="back-link">Назад к проектам</Link>
      <div className="page-header">
        <div><p className="eyebrow">Динамический роут /projects/:id</p><h1>{project.title}</h1></div>
        <StatusBadge status={project.status} />
      </div>
      <p className="lead">{project.description || "Описание отсутствует"}</p>
      <div className="info-grid">
        <div><strong>Владелец</strong><span>{project.owner?.name || "—"}</span></div>
        <div><strong>Участников</strong><span>{project.members?.length || 0}</span></div>
        <div><strong>Задач</strong><span>{tasks.length}</span></div>
      </div>
      <h2>Задачи проекта</h2>
      <div className="table-list">
        {tasks.map(task => <div className="table-row" key={task._id}><strong>{task.title}</strong><StatusBadge status={task.status} /><span>{task.priority}</span></div>)}
        {tasks.length === 0 && <p className="muted">Задач пока нет.</p>}
      </div>
    </section>
  );
}

export default ProjectDetails;
