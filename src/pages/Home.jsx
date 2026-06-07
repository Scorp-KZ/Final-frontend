import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="hero page-card">
      <div>
        <p className="eyebrow">Финальный проект</p>
        <h1>Управление проектами и задачами</h1>
        <p className="hero-text">
          Веб-приложение по: проектам, задачам, исполнители, теги, комментарии и другие.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? <Link className="primary-btn" to="/dashboard">Открыть панель</Link> : <Link className="primary-btn" to="/login">Войти в систему</Link>}

        </div>
      </div>
      <div className="hero-panel">
        <h3>Лорем ипсум....</h3>
        <ul>
          <li>Список 1</li>
          <li>Список 2</li>
          <li>Список 3</li>
          <li>Список 4</li>
          <li>Список 5</li>
        </ul>
      </div>
    </section>
  );
}

export default Home;
