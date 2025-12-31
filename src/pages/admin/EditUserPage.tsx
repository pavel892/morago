import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import '../admin.css';

type UserResponse = {
  id: number;
  name: string;
  phone: string;
  role: string;
  status: string;
};

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const res = await api.get<UserResponse>(`/admin/users/${id}`);
      setName(res.data.name);
      setPhone(res.data.phone);
      setRole(res.data.role);
      setStatus(res.data.status);
    } catch {
      setError('Failed to load user');
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);

      await api.put(`/admin/users/${id}`, {
        name,
        phone,
        role,
        status,
      });

      navigate('/admin/users');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-edit-user">
      <h1>Edit User</h1>

      <label>Name</label>
      <input value={name} onChange={e => setName(e.target.value)} />

      <label>Phone</label>
      <input value={phone} disabled />

      <label>Role</label>
      <select value={role} onChange={e => setRole(e.target.value)}>
        <option value="ROLE_USER">User</option>
        <option value="ROLE_TRANSLATOR">Translator</option>
        <option value="ROLE_ADMIN">Admin</option>
      </select>

      <label>Status</label>
      <select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="ACTIVE">Active</option>
        <option value="BLOCKED">Blocked</option>
      </select>

      {error && <p className="error-text">{error}</p>}

      <button onClick={handleSave} disabled={loading}>
        {loading ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
}