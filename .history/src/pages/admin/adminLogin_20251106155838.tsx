import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../adminLogin.css"; // если у тебя есть стили

export default function AdminLoginPage() {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post("https://morago-api.habsida.net/auth/login", {
        phone,
        password,
      });

      // ✅ Проверяем токен
      if (response.data?.token) {
        // ✅ Сохраняем токен в localStorage
        localStorage.setItem("adminToken", response.data.token);

        // ✅ Переход на список переводчиков
        navigate("/admin/translatorList");
      } else {
        setError("Login failed: no token returned.");
      }
    } catch (err: any) {
      setError("❌ Неверный логин или пароль");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleLogin}>
        <h1>Admin Login</h1>

        <label>Phone</label>
        <input
          type="text"
          placeholder="010xxxxxxxx"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Login"}
        </button>
      </form>
    </div>
  );
}