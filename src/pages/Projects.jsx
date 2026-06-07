import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const emptyForm = { title: "", description: "", status: "active", owner: "", members: [] };

function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    const [projectRes, userRes] = await Promise.all([
      apiRequest("/api/projects"),
      apiRequest("/api/users"),
    ]);
    setProjects(projectRes.data || []);
    setUsers(userRes.data || []);

    if (!form.owner && userRes.data?.[0]?._id) {
      setForm(prev => ({ ...prev, owner: userRes.data[0]._id, members: [userRes.data[0]._id] }));
    }
  }

  useEffect(() => {
    loadData().catch(err => setError(err.message));
  }, []);

  function openCreateModal() {
    setError("");
    setSuccess("");
    setEditingProject(null);
    setForm({ ...emptyForm, owner: users[0]?._id || "", members: users[0]?._id ? [users[0]._id] : [] });
    setShowModal(true);
  }

  function openEditModal(project) {
    setError("");
    setSuccess("");
    setEditingProject(project);
    setForm({
      title: project.title || "",
      description: project.description || "",
      status: project.status || "active",
      owner: project.owner?._id || project.owner || "",
      members: (project.members || []).map(member => member._id || member),
    });
    setShowModal(true);
  }

  function handleMemberChange(userId, checked) {
    setForm(prev => ({
      ...prev,
      members: checked
        ? Array.from(new Set([...prev.members, userId]))
        : prev.members.filter(id => id !== userId),
    }));
  }

  async function submitProject(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      members: form.members.length ? form.members : form.owner ? [form.owner] : [],
    };

    try {
      if (editingProject) {
        await apiRequest(`/api/projects/${editingProject._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Проект успешно обновлён");
      } else {
        await apiRequest("/api/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Проект успешно создан");
      }
      setShowModal(false);
      setEditingProject(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(`Удалить проект «${project.title}»? Это действие нельзя отменить.`);
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await apiRequest(`/api/projects/${project._id}`, { method: "DELETE" });
      setSuccess("Проект удалён");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <p className="eyebrow">Проекты</p>
          <h1>Проекты команды</h1>
        </div>
        <button className="primary-btn" onClick={openCreateModal}>Новый проект</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="cards-grid">
        {projects.map(project => (
          <article className="item-card" key={project._id}>
            <Link to={`/projects/${project._id}`} className="card-link-area">
              <div className="card-top">
                <h3>{project.title}</h3>
                <StatusBadge status={project.status} />
              </div>
              <p>{project.description || "Описание отсутствует"}</p>
              <small>Владелец: {project.owner?.name || "—"}</small>
            </Link>
            <div className="card-actions">
              <button className="ghost-btn" onClick={() => openEditModal(project)}>Редактировать</button>
              <button className="danger-btn" onClick={() => deleteProject(project)}>Удалить</button>
            </div>
          </article>
        ))}
        {projects.length === 0 && <p className="muted">Проекты пока не созданы.</p>}
      </div>

      {showModal && (
        <Modal title={editingProject ? "Редактировать проект" : "Создать проект"} onClose={() => setShowModal(false)}>
          <form className="form" onSubmit={submitProject}>
            <label>
              Название
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>
              Описание
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>
              Статус
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="planned">Запланирован</option>
                <option value="active">Активный</option>
                <option value="completed">Завершён</option>
              </select>
            </label>
            <label>
              Владелец
              <select value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })}>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
              </select>
            </label>
            <div className="checkbox-group">
              <strong>Участники</strong>
              {users.map(u => (
                <label key={u._id} className="checkbox-line">
                  <input
                    type="checkbox"
                    checked={form.members.includes(u._id)}
                    onChange={e => handleMemberChange(u._id, e.target.checked)}
                  />
                  {u.name} ({u.email})
                </label>
              ))}
            </div>
            <button className="primary-btn">{editingProject ? "Сохранить изменения" : "Создать проект"}</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default Projects;
