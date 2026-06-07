import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register, authLoading } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="auth-card">
      <h1>Регистрация</h1>
      <p>Тестовые пользователи предварительно созданы</p>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <label>Имя<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>Пароль<input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
        <button className="primary-btn" disabled={authLoading}>{authLoading ? "Создаём..." : "Зарегистрироваться"}</button>
      </form>
      <p className="muted">Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </section>
  );
}

export default Register;
