import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import '../translator.css';

type UserType = {
  name: string;
  phone: string;
};

export default function TranslatorProfile() {
  const [user, setUser] = useState<UserType>({
    name: '',
    phone: '',
  });


  useEffect(() => {
    const storedUser = localStorage.getItem('user');

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1 className="profile-title">My Profile</h1>

        <div className="profile-user">
          <img
            src="/avatar.png"
            alt="avatar"
            className="profile-avatar"
          />

          <div className="profile-user-info">
            <div className="profile-name">
              {user.name || '—'}
            </div>
            <div className="profile-phone">
              {user.phone || '—'}
            </div>
          </div>

           <Link
            to="/translator-profile/edit"
            className="profile-edit"
          >
            Edit
          </Link>
        </div>
      </div>

      <div className="profile-section">
        <h3 className="profile-section-title">Settings</h3>

        <Link to="/change-password" className="profile-item">
          <div className="profile-item-left">
            <img
              src="/translator-pages-images/lock.png"
              className="profile-icon"
            />
            <span>Change Password</span>
          </div>
        </Link>

        <Link to="/notifications" className="profile-item">
          <div className="profile-item-left">
            <img
              src="/translator-pages-images/Notification.png"
              className="profile-icon"
            />
            <span>Notifications</span>
          </div>
        </Link>
      </div>

      <div className="profile-section">
        <h3 className="profile-section-title">About the App</h3>

        <Link to="/faq" className="profile-item">
          <div className="profile-item-left">
            <img
              src="/translator-pages-images/Help.png"
              className="profile-icon"
            />
            <span>FAQ</span>
          </div>
        </Link>

        <Link to="/privacy-policy" className="profile-item">
          <div className="profile-item-left">
            <img
              src="/translator-pages-images/Security.png"
              className="profile-icon"
            />
            <span>Privacy Policy</span>
          </div>
        </Link>

        <Link to="/contact-us" className="profile-item">
          <div className="profile-item-left">
            <img
              src="/translator-pages-images/Team.png"
              className="profile-icon"
            />
            <span>Contact Us</span>
          </div>
        </Link>
      </div>
    </div>
  );
}