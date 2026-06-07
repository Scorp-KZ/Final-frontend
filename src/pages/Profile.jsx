import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, logout } = useAuth();
  return (
    <section className="page-card narrow">
      <p className="eyebrow">Страница профиля</p>
      <h1>Мой профиль</h1>
      <div className="profile-box">
        <p><strong>Имя:</strong> {user?.name || "Не указано"}</p>
        <p><strong>Email:</strong> {user?.email || "Не указано"}</p>
        <p><strong>Роль:</strong> {user?.role || "user"}</p>
      </div>
      <button className="danger-btn" onClick={logout}>Выйти из аккаунта</button>
    </section>
  );
}

export default Profile;
