import { NavLink, useLocation } from 'react-router-dom';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import './Footer.css';
import { useAuth } from '../../context/Auth/useAuth';

export default function Footer() {
  const location = useLocation();
  const { t } = useTranslation('footerNavigation');
  const { role } = useAuth();
  return (
    <footer style={{ boxShadow: '0px 4px 120px rgba(193, 193, 197, 0.15)' }}>
      {role === 'ROLE_USER' && (
        <>
          <NavLink to="/user-home-page" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/user-home-page')
                  ? '../../../public/footer/Icon-onfocus.svg'
                  : '../../../public/footer/Icon.svg'
              }
              alt="icon"
            />
            <span className={`${location.pathname.startsWith('/user-home-page') ? 'menu-item-onfocus' : 'menu-item'}`}>
              {t('homepage')}
            </span>
          </NavLink>

          <NavLink to="/user-calls" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/user-calls')
                  ? '../../../public/footer/phone-onfocus.svg'
                  : '../../../public/footer/phone.svg'
              }
              alt="icon"
            />
            <span className={`${location.pathname.startsWith('/user-calls') ? 'menu-item-onfocus' : 'menu-item'}`}>
              {t('calls_page')}
            </span>
          </NavLink>

          <NavLink to="/user-profile" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/user-profile')
                  ? '../../../public/footer/profile-onfocus.svg'
                  : '../../../public/footer/profile.svg'
              }
              alt="icon"
            />
            <span className={`${location.pathname.startsWith('/user-profile') ? 'menu-item-onfocus' : 'menu-item'}`}>
              {t('profile_page')}
            </span>
          </NavLink>
        </>
      )}

      {role === 'ROLE_TRANSLATOR' && (
        <>
          <NavLink to="/translator-home-page" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/translator-home-page')
                  ? '../../../public/footer/Icon-onfocus.svg'
                  : '../../../public/footer/Icon.svg'
              }
              alt="icon"
            />
            <span
              className={`${location.pathname.startsWith('/translator-home-page') ? 'menu-item-onfocus' : 'menu-item'}`}
            >
              {t('homepage')}
            </span>
          </NavLink>

          <NavLink to="/translator-calls" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/translator-calls')
                  ? '../../../public/footer/phone-onfocus.svg'
                  : '../../../public/footer/phone.svg'
              }
              alt="icon"
            />
            <span
              className={`${location.pathname.startsWith('/translator-calls') ? 'menu-item-onfocus' : 'menu-item'}`}
            >
              {t('calls_page')}
            </span>
          </NavLink>

          <NavLink to="/translator-profile" className="footer-link">
            <img
              src={
                location.pathname.startsWith('/translator-profile')
                  ? '../../../public/footer/profile-onfocus.svg'
                  : '../../../public/footer/profile.svg'
              }
              alt="icon"
            />
            <span
              className={`${location.pathname.startsWith('/translator-profile') ? 'menu-item-onfocus' : 'menu-item'}`}
            >
              {t('profile_page')}
            </span>
          </NavLink>
        </>
      )}
    </footer>
  );
}
