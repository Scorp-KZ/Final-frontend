import { Link, NavLink } from "react-router-dom";
import classNames from "classnames";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="navbar">
      <Link to="/" className="brand">FINAL</Link>

      <nav className="nav-links">
        <NavLink to="/" className={({ isActive }) => classNames({ active: isActive })}>Главная</NavLink>
        {isAuthenticated && <NavLink to="/dashboard" className={({ isActive }) => classNames({ active: isActive })}>Панель</NavLink>}
        {isAuthenticated && <NavLink to="/projects" className={({ isActive }) => classNames({ active: isActive })}>Проекты</NavLink>}
        {isAuthenticated && <NavLink to="/tasks" className={({ isActive }) => classNames({ active: isActive })}>Задачи</NavLink>}
        {isAuthenticated && <NavLink to="/tags" className={({ isActive }) => classNames({ active: isActive })}>Теги</NavLink>}
      </nav>

      <div className="nav-actions">
        <button className="ghost-btn" onClick={toggleTheme}>{darkMode ? "Светлая тема" : "Темная тема"}</button>
        {isAuthenticated ? (
          <>
            <Link className="profile-chip" to="/profile">{user?.name || "Профиль"}</Link>
            <button className="danger-btn" onClick={logout}>Выйти</button>
          </>
        ) : (
          <>
            <Link className="ghost-btn" to="/login">Войти</Link>
            <Link className="primary-btn" to="/register">Регистрация</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
