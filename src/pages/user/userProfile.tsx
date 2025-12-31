import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import './userProfile.css';
import { useRef, useState } from 'react';
import api from '../../services/api';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { useAuth } from '../../context/Auth/useAuth';

export default function UserProfile() {
  const [profileImgUrl, setProfileImgUrl] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const auth = useAuth();
  const navigate = useNavigate();

  const { t } = useTranslation('userProfile');

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0]) return;

    const profileImg = e.target.files[0];
    const formData = new FormData();
    formData.append('file', profileImg);

    try {
      const res = await api.post('/profile/avatar/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setProfileImgUrl(res.data.path);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError(String(err));
      }
    }
  }

  function handleLogOut() {
    auth.logout();
    navigate('/');
  }

  return (
    <div className="user-profile-container">
      <div className="user-profile-inner-container">
        <img
          style={{ width: '100%', display: 'block' }}
          src="../../../public/user-pages-images/Background-6.png"
          alt="Background"
        />
        <div
          style={{
            position: 'absolute',
            width: '80%',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <p style={{ marginTop: '74px', marginBottom: '34px', color: '#FFFFFF', fontWeight: '600', fontSize: '22px' }}>
            {t('profile_heading')}
          </p>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div>
              {profileImgUrl ? (
                <img
                  onClick={() => inputRef.current?.click()}
                  src={`https://morago-api.habsida.net/uploads/${profileImgUrl}`}
                  alt="profile image"
                />
              ) : (
                <div
                  onClick={() => inputRef.current?.click()}
                  style={{
                    width: '54px',
                    height: '54px',
                    background: '#a7a9b7',
                    borderRadius: '50%',
                    marginRight: '16px',
                  }}
                ></div>
              )}
              <input type="file" ref={inputRef} onChange={handleUpload} style={{ display: 'none' }} />
            </div>

            {apiError && <p style={{ color: '#B50000' }}>{apiError}</p>}

            <Button
              text={t('edit_btn')}
              style={{
                width: '120px',
                height: '34px',
                fontSize: '14px',
                borderRadius: '40px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
              }}
              onClick={() => {
                navigate('/user-edit-profile-page');
              }}
            />
          </div>
        </div>
      </div>

      <div className="user-profile-bottom-container">
        <p style={{ fontWeight: '600', color: '#191D31', marginBottom: '20px' }}>{t('settings_label')}</p>
        <LanguageSwitcher />
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            paddingLeft: '14px',
            border: '1px solid #f3f3f3',
            borderRadius: '12px',
            width: '100%',
            height: '46px',
            marginBottom: '15px',
            marginTop: '20px',
          }}
          onClick={() => {
            navigate('/user-change-password-page');
          }}
        >
          <img
            style={{
              width: '24px',
              height: '24px',
            }}
            src="../../../public/lock-onfocus.svg"
            alt="Lock icon"
          />
          {t('change_password_btn')}
        </button>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            paddingLeft: '14px',
            border: '1px solid #f3f3f3',
            borderRadius: '12px',
            width: '100%',
            height: '46px',
            marginBottom: '30px',
          }}
          onClick={() => {
            navigate('/notifications-page');
          }}
        >
          <img
            style={{
              width: '24px',
              height: '24px',
            }}
            src="../../../public/Notification.svg"
            alt="Notification icon"
          />
          {t('notifications_btn')}
        </button>

        <p style={{ fontWeight: '600', color: '#191D31', marginBottom: '20px', marginTop: '30px' }}>
          {t('about_the_app_label')}
        </p>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            paddingLeft: '14px',
            border: '1px solid #f3f3f3',
            borderRadius: '12px',
            width: '100%',
            height: '46px',
            marginBottom: '15px',
          }}
        >
          <img
            style={{
              width: '24px',
              height: '24px',
            }}
            src="../../../public/Help.svg"
            alt="Help icon"
          />
          {t('faq_btn')}
        </button>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            paddingLeft: '14px',
            border: '1px solid #f3f3f3',
            borderRadius: '12px',
            width: '100%',
            height: '46px',
            marginBottom: '15px',
          }}
        >
          <img
            style={{
              width: '24px',
              height: '24px',
            }}
            src="../../../public/Security.svg"
            alt="Security icon"
          />
          {t('privacy_policy_btn')}
        </button>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            paddingLeft: '14px',
            border: '1px solid #f3f3f3',
            borderRadius: '12px',
            width: '100%',
            height: '46px',
            marginBottom: '15px',
          }}
        >
          <img
            style={{
              width: '24px',
              height: '24px',
            }}
            src="../../../public/Team.svg"
            alt="Team icon"
          />
          {t('contact_us_btn')}
        </button>

        <Button text={t('logout_btn')} onClick={handleLogOut} />
      </div>
    </div>
  );
}
