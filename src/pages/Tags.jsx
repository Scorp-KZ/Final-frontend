import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import Modal from "../components/Modal";

const emptyForm = { name: "", color: "#4f46e5", tasks: [] };

function Tags() {
  const [tags, setTags] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    const [tagRes, taskRes] = await Promise.all([
      apiRequest("/api/tags"),
      apiRequest("/api/tasks"),
    ]);
    setTags(tagRes.data || []);
    setTasks(taskRes.data || []);
  }

  useEffect(() => {
    loadData().catch(err => setError(err.message));
  }, []);

  function openCreateModal() {
    setError("");
    setSuccess("");
    setEditingTag(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(tag) {
    setError("");
    setSuccess("");
    setEditingTag(tag);
    setForm({
      name: tag.name || "",
      color: tag.color || "#4f46e5",
      tasks: (tag.tasks || []).map(task => task._id || task),
    });
    setShowModal(true);
  }

  function handleTaskChange(taskId, checked) {
    setForm(prev => ({
      ...prev,
      tasks: checked
        ? Array.from(new Set([...prev.tasks, taskId]))
        : prev.tasks.filter(id => id !== taskId),
    }));
  }

  async function submitTag(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingTag) {
        await apiRequest(`/api/tags/${editingTag._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        setSuccess("Тег успешно обновлён");
      } else {
        await apiRequest("/api/tags", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setSuccess("Тег успешно создан");
      }
      setShowModal(false);
      setEditingTag(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTag(tag) {
    const confirmed = window.confirm(`Удалить тег «${tag.name}»?`);
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await apiRequest(`/api/tags/${tag._id}`, { method: "DELETE" });
      setSuccess("Тег удалён");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <p className="eyebrow">Теги</p>
          <h1>Теги задач</h1>
        </div>
        <button className="primary-btn" onClick={openCreateModal}>Новый тег</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="tag-grid">
        {tags.map(tag => (
          <article className="tag-card" key={tag._id}>
            <div className="tag-main">
              <span style={{ backgroundColor: tag.color }} />
              <strong>{tag.name}</strong>
              <small>{tag.tasks?.length || 0} задач</small>
            </div>
            <div className="card-actions">
              <button className="ghost-btn" onClick={() => openEditModal(tag)}>Редактировать</button>
              <button className="danger-btn" onClick={() => deleteTag(tag)}>Удалить</button>
            </div>
          </article>
        ))}
        {tags.length === 0 && <p className="muted">Теги пока не созданы.</p>}
      </div>

      {showModal && (
        <Modal title={editingTag ? "Редактировать тег" : "Создать тег"} onClose={() => setShowModal(false)}>
          <form className="form" onSubmit={submitTag}>
            <label>
              Название
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Цвет
              <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />
            </label>
            <div className="checkbox-group">
              <strong>Связанные задачи</strong>
              {tasks.map(task => (
                <label key={task._id} className="checkbox-line">
                  <input
                    type="checkbox"
                    checked={form.tasks.includes(task._id)}
                    onChange={e => handleTaskChange(task._id, e.target.checked)}
                  />
                  {task.title}
                </label>
              ))}
              {tasks.length === 0 && <p className="muted">Сначала создайте задачи.</p>}
            </div>
            <button className="primary-btn">{editingTag ? "Сохранить изменения" : "Создать тег"}</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default Tags;
