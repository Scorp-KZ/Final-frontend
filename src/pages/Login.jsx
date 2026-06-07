import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login, authLoading } = useAuth();
  const [form, setForm] = useState({ email: "aidarkhanov@mail.ru", password: "123456" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="auth-card">
      <h1>Вход</h1>
      <p>Данные по авторизации дополнительно выслал в файле Readme.txt</p>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <label>Email<input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>Пароль<input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
        <button className="primary-btn" disabled={authLoading}>{authLoading ? "Входим..." : "Войти"}</button>
      </form>
      <p className="muted">Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
    </section>
  );
}

export default Login;
