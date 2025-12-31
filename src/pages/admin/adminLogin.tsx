import React, { useState } from 'react';
import AdminAuthLayout from '../../components/AdminAuthLayout';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { stompService } from '../../services/stompService';

const AdminLogin: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await api.post(
        '/auth/login',
        {
          phone: phone,
          password: password,
        },
        { skipAuth: true }
      );

      // Получаем токен из ответа
      const token = response.data?.token;

      if (!token) throw new Error("Token not found");

      localStorage.setItem('token', token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('role', 'admin');

      // 🟢 WEB SOCKET
      stompService.connect(token, () => {
        console.log("✔ Admin WebSocket activated");
      });

      navigate('/admin/translatorList');
    } catch (err) {
      console.error('Login error:', err);
      setError('Неверный email или пароль');
    }
  };

  return (
    <AdminAuthLayout title="Login">
      <input
        className="admin-auth__field"
        type="text"
        placeholder="Email"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <input
        className="admin-auth__field"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button className="admin-auth__btn" onClick={handleLogin}>
        Login
      </button>
      {error && <p style={{ color: 'red', fontSize: '13px' }}>{error}</p>}
      <a className="admin-auth__link" href="/admin/request-pass">
        Forgot Password?
      </a>
    </AdminAuthLayout>
  );
};

export default AdminLogin;
