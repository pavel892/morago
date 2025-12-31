import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { useEffect, useState } from 'react';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import './userHomePage.css';
import api from '../../services/api';

export default function UserHomePage() {
  const [showBanner, setShowBanner] = useState(false);
  const [isBannerShown, setIsBannerShown] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [topUpBanner, setTopUpBanner] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const minutes = balance && balance / 5000;
  const navigate = useNavigate();
  const { t } = useTranslation('userHomepage');

  useEffect(() => {
    async function checkFirstPurchase() {
      const res = await api.get('/profile/calls/history');
      const totalElements = res.data.totalElements;
      if (totalElements === 0) {
        setShowBanner(true);
      }
    }
    checkFirstPurchase();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    async function fetchUserBalance() {
      try {
        const res = await api.get('/profile/balance');
        const balance = res.data;
        setBalance(balance);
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
    fetchUserBalance();
  }, []);

  useEffect(() => {
    const bannerSeen = localStorage.getItem('bannerSeen') === 'true';
    setIsBannerShown(bannerSeen);
    if (!bannerSeen) {
      setShowBanner(true);
    }
  }, []);

  function bannerOnClose() {
    localStorage.setItem('bannerSeen', 'true');
    setShowBanner(false);
    setIsBannerShown(true);
  }

  function openBanner() {
    setTopUpBanner(true);
  }

  function closeBanner() {
    setTopUpBanner(false);
  }
  return (
    <div className="user-home-page-container">
      <div className="user-home-page-inner-container">
        <img src="../../../public/user-pages-images/Background-4.png" alt="Background" />
        <div className="user-home-page-upper-container">
          <div className="user-home-page-upper-inner-container">
            <div className="user-home-page-logo-container">
              <img src="../../../public/Logo-Container.svg" alt="Logo" />
            </div>
            <div className="user-home-page-notifications-container" onClick={() => navigate('/notifications-page')}>
              <img src="../../../public/user-pages-images/notification.svg" alt="notification" />
            </div>
          </div>

          <div className="user-home-page-balance-container">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className="user-home-page-balance-header">{t('my_balance_label')}</p>

              <div className="user-home-page-balance-inner-container">
                <img src="../../../public/user-pages-images/coin-icon-2.svg" alt="coin-icon" />
                {isLoading ? (
                  <p>Loading...</p>
                ) : (
                  <p style={{ fontWeight: 500, fontSize: '22.7px', color: '#191D31' }}>{balance}</p>
                )}
                {apiError && <p style={{ color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
                <p style={{ fontSize: '12px', color: '#A7A9B7' }}>
                  ~{balance && balance > 0 ? minutes : 0} {t('minutes')}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <p style={{ color: '#1D272F', fontSize: '12px', fontWeight: 500 }}>{t('top_up_btn')}</p>
              <img
                onClick={() => {
                  navigate('/user-balance-page');
                }}
                style={{ width: '20px', height: '20px' }}
                src="../../../public/user-pages-images/add-square.svg"
                alt="add-square"
              />
            </div>
          </div>

          <Button
            text={t('select_btn')}
            className="select-translator-button"
            onClick={() => {
              if (balance && balance > 0) {
                navigate('/user-home-page/choose-topic');
              } else {
                openBanner();
              }
            }}
          />
        </div>
      </div>
      <div className="user-home-page-bottom-container">
        <p className="select-topics-header">{t('topics_label')}</p>
        <div className="categories-container"></div>

        <p className="recent-calls-header">{t('calls_label')}</p>
        <div style={{ marginBottom: '11px' }}></div>

        {showBanner && !isBannerShown && (
          <div className="first-banner">
            <div className="first-banner-container">
              <p className="first-paragraph">{t('modal_heading')}</p>
              <p className="second-paragraph">{t('modal_text')}</p>

              <div style={{ width: '87%' }}>
                <img
                  style={{
                    display: 'block',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                  }}
                  src="../../../public/user-pages-images/modal-image.svg"
                  alt="image"
                />
                <Button
                  text={t('try_btn')}
                  className="button"
                  onClick={() => {
                    setShowBanner(false);
                    bannerOnClose();
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {topUpBanner && (
          <div className="second-banner">
            <div className="second-banner-container">
              <p style={{ fontWeight: 600, fontSize: '17px', color: '#000000' }}>{t('second_modal_heading')}</p>
              <p style={{ color: '#000000', fontSize: '13px', textAlign: 'center', marginBottom: '20px' }}>
                {t('second_modal_text')}
              </p>

              <div
                style={{
                  width: '90%',
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '5%',
                }}
              >
                <Button
                  text={t('later_btn')}
                  className="later-button"
                  onClick={() => {
                    closeBanner();
                  }}
                />
                <Button
                  text={t('top_up_btn')}
                  className="topup-button"
                  onClick={() => {
                    closeBanner();
                    navigate('/user-balance-page');
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
