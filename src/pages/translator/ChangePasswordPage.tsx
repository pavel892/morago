import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../../services/api';
import '../translator.css';

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    setError(null);
    setSuccess(false);

    if (!currentPassword || !newPassword || !repeatPassword) {
      setError('Fill all fields');
      return;
    }

    if (newPassword !== repeatPassword) {
      setError('New passwords do not match');
      return;
    }

    try {
      setLoading(true);

      await api.post('/profile/password/update', {
  oldPassword: currentPassword,
  newPassword,
  confirmPassword: repeatPassword,
});

      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setRepeatPassword('');

    } catch (e: any) {
      setError(
        e?.response?.data?.message || 'Failed to change password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-container">
      {/* Header */}
      <div className="change-password-header">
        <button className="back-circle" onClick={() => navigate(-1)}>
          <img src="/translator-pages-images/Back.png" alt="back" />
        </button>
        <h1>Change Password</h1>
      </div>

      {/* Form */}
      <div className="change-password-form">
        {/* Current password */}
        <label>Current Password</label>
        <div className="input-wrapper">
          <img
            src="/translator-pages-images/lock.png"
            className="left-icon"
          />
          <input
            type={showCurrent ? 'text' : 'password'}
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <img
            src="/translator-pages-images/eye.png"
            className="right-icon"
            onClick={() => setShowCurrent(!showCurrent)}
          />
        </div>

        <div className="forgot-password">Forgot Password</div>

        {/* New password */}
        <label>New Password</label>
        <div className="input-wrapper">
          <img
            src="/translator-pages-images/lock.png"
            className="left-icon"
          />
          <input
            type="password"
            placeholder="Enter New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        {/* Repeat */}
        <label>Repeat New Password</label>
        <div className="input-wrapper">
          <img
            src="/translator-pages-images/lock.png"
            className="left-icon"
          />
          <input
            type="password"
            placeholder="Repeat New Password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
        </div>

        {/* ✅ INLINE MESSAGES */}
        {error && <p className="error-text">{error}</p>}
        {success && (
          <p className="success-text">
            Password successfully changed
          </p>
        )}

        <button
          className="save-button"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}