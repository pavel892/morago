import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import './userBalanceHomepage.css';
import TranslatorCard from '../../components/TranslatorCard/TranslatorCard';
import '../../i18n';
import { useTranslation } from 'react-i18next';

type TranslatorType = {
  id: number;
  nameWithInitials: string;
  averageRating: number;
  imageUrl: string;
};

export default function UserBalanceHomepage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [translators, setTranslators] = useState<TranslatorType[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation('userBalancePage');

  useEffect(() => {
    async function fetchBalance() {
      const res = await api.get('/profile/balance');
      const balance = res.data;
      setBalance(balance);
    }
    fetchBalance();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    async function fetchTranslators() {
      try {
        const res = await api.get('/user/translators');
        setTranslators(res.data.content);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setApiError(err.message);
        } else {
          setApiError(String(err));
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchTranslators();
  }, []);

  return (
    <div className="balance-home-page-container">
      <div className="background-container">
        <img src="../../public/user-pages-images/Background-4.png" alt="Background" />
        <div className="header-container">
          <div className="header-inner-container">
            <div className="logo-container">
              <img src="../../public/Logo-Container.svg" alt="Logo" />
            </div>
            <div className="notifications-container" onClick={() => navigate('/notifications-page')}>
              <img src="../../public/user-pages-images/notification.svg" alt="notifications" />
            </div>
          </div>

          <div className="balance-container">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className="balance-header">{t('my_balance_label')}</p>

              <div className="balance-inner-container">
                <img src="../../public/user-pages-images/coin-icon-2.svg" alt="coin-icon" />
                <p style={{ fontWeight: 500, fontSize: '22.7px', color: '#191D31' }}>{balance}</p>
              </div>
            </div>
          </div>

          <Button
            text={t('top_up_balance_label')}
            className="top-up-balance-button"
            onClick={() => {
              navigate('/user-balance-page');
            }}
          />
        </div>
      </div>

      <div className="bottom-container">
        <p className="details-header">{t('details_label')}</p>
        {isLoading && <p>{t('loading')}</p>}

        {translators.map((translator) => {
          return (
            <TranslatorCard
              key={translator.id}
              name={translator.nameWithInitials}
              themes="themes"
              rating={translator.averageRating}
              id={translator.id}
            />
          );
        })}

        {apiError && <p style={{ color: '#B50000' }}>{apiError}</p>}
      </div>
    </div>
  );
}
