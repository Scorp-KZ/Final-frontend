import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="not-found page-card">
      <h1>404</h1>
      <h2>Страница не найдена</h2>
      <p>Проверьте адрес или вернитесь на главную страницу.</p>
      <Link className="primary-btn" to="/">На главную</Link>
    </section>
  );
}

export default NotFound;
