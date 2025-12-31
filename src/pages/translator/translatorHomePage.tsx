import './translatorHomePage.css';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import Button from '../../components/Button';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import CallCard from './CallCard';
import type { CallCardData } from './CallCard';

type RecentCall = {
  id: number;
  recipientId: number;
  themeId: number;
  name: string;
  subject: string;
  price: number;
  duration: string;
};

export default function TranslatorHomePage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [users, setUsers] = useState<'Available' | 'Not available'>('Available');

  const [recentCalls, setRecentCalls] = useState<RecentCall[]>([]);

  const navigate = useNavigate();
  const { t } = useTranslation('translatorHomepage');

  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken');

  /* =======================
     BALANCE
  ======================= */
  useEffect(() => {
    if (!token) return;

    async function fetchTranslatorBalance() {
      setIsLoading(true);
      try {
        const res = await api.get('/profile/balance', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setBalance(res.data);
      } catch (err: any) {
        setApiError(err.message || 'Balance error');
      } finally {
        setIsLoading(false);
      }
    }

    fetchTranslatorBalance();
  }, [token]);
  
  
  useEffect(() => {
  async function fetchRecentCalls() {
    try {
      const res = await api.get('/profile/calls/history');

      // ⚠️ если backend возвращает Page
      const calls = res.data.content ?? res.data;

      const mapped = calls.map((call: any) => ({
        id: call.id,
        name: call.name,
        subject: call.theme,
        price: call.coins,
        duration: `${call.duration} min`,
      }));

      setRecentCalls(mapped);
    } catch (e) {
      console.error('Call history error', e);
      setRecentCalls([]);
    }
  }

  fetchRecentCalls();
}, []);

  return (
    <div className="translator-home-page-container">
      {/* =======================
          TOP PART
      ======================= */}
      <div className="translator-home-page-inner-container">
        <img
          src="/translator-pages-images/Background-1.png"
          alt="Background"
        />

        <div className="translator-home-page-upper-container">
          <div className="translator-home-page-upper-inner-container">
            <div className="translator-home-page-logo-container">
              <img src="/Logo-Container.svg" alt="Logo" />
            </div>

            <div
              className="translator-home-page-notifications-container"
              onClick={() => navigate('/notifications-page')}
            >
              <img
                src="/translator-pages-images/notification.svg"
                alt="notification"
              />
            </div>
          </div>

          {/* =======================
              BALANCE
          ======================= */}
          <div className="translator-home-page-balance-container">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className="translator-home-page-balance-header">
                {t('my_balance_label')}
              </p>

              <div className="translator-home-page-balance-inner-container">
                <img
                  src="/translator-pages-images/coin-icon.svg"
                  alt="coin"
                />

                {isLoading ? (
                  <p>{t('loading')}</p>
                ) : (
                  <p
                    style={{
                      fontWeight: 500,
                      fontSize: '22.7px',
                      color: '#191D31',
                    }}
                  >
                    {balance} {t('currency')}
                  </p>
                )}
              </div>

              {apiError && (
                <p style={{ color: '#B50000', fontSize: '14px' }}>
                  {apiError}
                </p>
              )}
            </div>

            <img
              src="/translator-pages-images/Arrow-Right-Icon.svg"
              alt="Arrow"
              onClick={() => navigate('/translator-balance-page')}
            />
          </div>

          {/* =======================
              AVAILABLE / NOT
          ======================= */}
          <div className="translator-home-page-buttons-container">
            <Button
              onClick={() => setUsers('Available')}
              text={t('available_btn')}
              className={`users-list-button ${
                users === 'Available'
                  ? 'available-users-list-button-on-focus'
                  : 'users-list-button-no-focus'
              }`}
            />

            <Button
              onClick={() => setUsers('Not available')}
              text={t('not_available_btn')}
              className={`users-list-button ${
                users === 'Not available'
                  ? 'not-available-users-list-button-on-focus'
                  : 'users-list-button-no-focus'
              }`}
            />
          </div>
        </div>
      </div>

      {/* =======================
          RECENT CALLS
      ======================= */}
      <div className="translator-home-page-bottom-container">
        <p
          style={{
            fontWeight: 600,
            color: '#191D31',
            marginBottom: '20px',
          }}
        >
          {t('call_history')}
        </p>

        <div
          style={{
            border: '1px solid #F3F3F3',
            borderRadius: '12px',
            padding: '12px',
          }}
        >    
            <div
              style={{
                height: '120px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <p style={{ color: '#A7A9B7', fontSize: '14px' }}>
                {t('no_call_history')}
              </p>
            </div>
        </div>
      </div>
    </div>
  );
}