import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import './translatorBalanceHomepage.css';
import Button from '../../components/Button';
import '../../i18n';
import { useTranslation } from 'react-i18next';

export default function TranslatorBalanceHomepage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const { t } = useTranslation('translatorBalancePage');

  useEffect(() => {
  setIsLoading(true);

  async function fetchTranslatorBalance() {
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('accessToken');

      if (!token) {
        setApiError('Token not found');
        return;
      }

      const res = await api.get('/profile/balance', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBalance(res.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Unknown Error');
      }
    } finally {
      setIsLoading(false);
    }
  }

  fetchTranslatorBalance();
}, []);

  return (
    <div className="translator-balance-home-page-container">
      <div className="translator-balance-home-page-inner-container">
        <img src="../../../public/translator-pages-images/Background-2.png" alt="Background" />

        <div className="translator-balance-home-page-upper-container">
          <div className="translator-balance-home-page-upper-inner-container">
            <div className="translator-balance-home-page-logo-container">
              <img src="../../../public/Logo-Container.svg" alt="Logo" />
            </div>

            <div
              className="translator-balance-home-page-notifications-container"
              onClick={() => {
                navigate('/notifications-page');
              }}
            >
              <img src="../../../public/translator-pages-images/notification.svg" alt="notification" />
            </div>
          </div>

          <div className="translator-balance-home-page-balance-container">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className="translator-balance-home-page-balance-header">{t('my_balance_label')}</p>
              <div className="translator-balance-home-page-balance-inner-container">
                <img src="../../../public/translator-pages-images/coin-icon.svg" alt="coin-icon" />

                {isLoading ? (
                  <p>{t('loading')}</p>
                ) : (
                  <p style={{ fontWeight: 500, fontSize: '22.7px', color: '#191D31' }}>
                    {balance} {t('currency')}
                  </p>
                )}
                {apiError && <p style={{ color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
              </div>
            </div>
          </div>

          <Button
            text={t('withdrawal_of_funds_btn')}
            style={{
              border: '1px solid #A7A9B7',
              width: '100%',
              height: '56px',
              borderRadius: '30px',
              fontWeight: '600',
              color: '#FFFFFF',
            }}
            onClick={() => {
              navigate('/translator-balance-page');
            }}
          />
        </div>
      </div>

      <div className="translator-balance-home-page-bottom-container">
        <p style={{ fontWeight: '600', color: '#191D31', marginBottom: '20px' }}>{t('details')}</p>
      </div>
    </div>
  );
}
