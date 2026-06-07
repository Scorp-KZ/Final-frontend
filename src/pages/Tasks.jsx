import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const emptyForm = {
  title: "",
  description: "",
  project: "",
  assignee: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    const [taskRes, projectRes, userRes] = await Promise.all([
      apiRequest("/api/tasks"),
      apiRequest("/api/projects"),
      apiRequest("/api/users"),
    ]);
    setTasks(taskRes.data || []);
    setProjects(projectRes.data || []);
    setUsers(userRes.data || []);

    if (!form.project && projectRes.data?.[0]?._id) {
      setForm(prev => ({ ...prev, project: projectRes.data[0]._id }));
    }
  }

  useEffect(() => {
    loadData().catch(err => setError(err.message));
  }, []);

  const filteredTasks = useMemo(
    () => statusFilter === "all" ? tasks : tasks.filter(task => task.status === statusFilter),
    [tasks, statusFilter]
  );

  function openCreateModal() {
    setError("");
    setSuccess("");
    setEditingTask(null);
    setForm({
      ...emptyForm,
      project: projects[0]?._id || "",
      assignee: users[0]?._id || "",
    });
    setShowModal(true);
  }

  function openEditModal(task) {
    setError("");
    setSuccess("");
    setEditingTask(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      project: task.project?._id || task.project || "",
      assignee: task.assignee?._id || task.assignee || "",
      status: task.status || "todo",
      priority: task.priority || "medium",
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
    setShowModal(true);
  }

  async function submitTask(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      assignee: form.assignee || undefined,
      dueDate: form.dueDate || undefined,
    };

    try {
      if (editingTask) {
        await apiRequest(`/api/tasks/${editingTask._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Задача успешно обновлена");
      } else {
        await apiRequest("/api/tasks", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Задача успешно создана");
      }
      setShowModal(false);
      setEditingTask(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(task) {
    const confirmed = window.confirm(`Удалить задачу «${task.title}»?`);
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await apiRequest(`/api/tasks/${task._id}`, { method: "DELETE" });
      setSuccess("Задача удалена");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function quickStatus(task, status) {
    try {
      setError("");
      setSuccess("");
      await apiRequest(`/api/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setSuccess("Статус задачи обновлён");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <p className="eyebrow">Задачи</p>
          <h1>Задачи проекта</h1>
        </div>
        <button className="primary-btn" onClick={openCreateModal}>Новая задача</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="toolbar">
        <label>
          Фильтр статуса
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">Все</option>
            <option value="todo">К выполнению</option>
            <option value="in_progress">В работе</option>
            <option value="done">Готово</option>
          </select>
        </label>
      </div>

      <div className="table-list">
        {filteredTasks.map(task => (
          <div className="table-row task-row" key={task._id}>
            <strong>{task.title}</strong>
            <span>{task.project?.title || "—"}</span>
            <StatusBadge status={task.status} />
            <span>{task.priority}</span>
            <div className="row-actions">
              <select value={task.status} onChange={e => quickStatus(task, e.target.value)}>
                <option value="todo">todo</option>
                <option value="in_progress">in_progress</option>
                <option value="done">done</option>
              </select>
              <button className="ghost-btn" onClick={() => openEditModal(task)}>Редактировать</button>
              <button className="danger-btn" onClick={() => deleteTask(task)}>Удалить</button>
            </div>
          </div>
        ))}
        {filteredTasks.length === 0 && <p className="muted">Задач по выбранному фильтру нет.</p>}
      </div>

      {showModal && (
        <Modal title={editingTask ? "Редактировать задачу" : "Создать задачу"} onClose={() => setShowModal(false)}>
          <form className="form" onSubmit={submitTask}>
            <label>
              Название
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>
              Описание
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>
              Проект
              <select value={form.project} onChange={e => setForm({ ...form, project: e.target.value })}>
                {projects.map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
              </select>
            </label>
            <label>
              Исполнитель
              <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}>
                <option value="">Не назначен</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
              </select>
            </label>
            <label>
              Статус
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="todo">К выполнению</option>
                <option value="in_progress">В работе</option>
                <option value="done">Готово</option>
              </select>
            </label>
            <label>
              Приоритет
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </select>
            </label>
            <label>
              Срок выполнения
              <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
            </label>
            <button className="primary-btn">{editingTask ? "Сохранить изменения" : "Создать задачу"}</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default Tasks;
