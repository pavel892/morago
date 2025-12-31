import { useLocation, useNavigate } from 'react-router-dom';
import TranslatorCard from '../../components/TranslatorCard/TranslatorCard';
import './chooseTranslator.css';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import TranslatorInfo from '../../components/TranslatorInfo/TranslatorInfo';
import Button from '../../components/Button';
import { useWebRTC } from '../../context/WebRTC/useWebRTC';
import CallSession from '../../components/CallSession';

type TranslatorType = {
  id: number;
  nameWithInitials: string;
  averageRating: number;
  imageUrl: string;
};

type ThemesType = {
  id: number;
  name: string;
  iconUrl: string | null;
};

type TranslatorTypeForModal = {
  id: number;
  firstName: string;
  lastName: string;
  isOnline: boolean;
  levelOfKorean: number;
  languages: string[];
  themes: ThemesType[];
  averageRating: number;
};

export default function ChooseTranslator() {
  const [modal, setModal] = useState<boolean>(false);
  const [translators, setTranslators] = useState<TranslatorType[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [translator, setTranslator] = useState<TranslatorTypeForModal | null>(null);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [isLoadingModal, setIsLoadingModal] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [callApiError, setCallApiError] = useState<string | null>(null);

  const minutes = balance && balance / 5000;
  const navigate = useNavigate();
  const location = useLocation();

  const { theme } = location.state || {};
  const { t } = useTranslation('userTopicsPage');

  const { startCall, connected } = useWebRTC();

  useEffect(() => {
    setIsLoading(true);
    async function fetchTranslators() {
      try {
        const res = await api.get('/user/translators', {
          params: theme?.id ? { themeId: theme.id } : undefined,
        });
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
  }, [theme?.id]);

  useEffect(() => {
    async function fetchBalance() {
      const res = await api.get('/profile/balance');
      const balance = res.data;
      setBalance(balance);
    }
    fetchBalance();
  }, []);

  async function handleClick(id: number) {
    setModal(true);
    setIsLoadingModal(true);
    try {
      const res = await api.get(`/user/translators/${id}`);
      setTranslator(res.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorModal(err.message);
      } else {
        setErrorModal(String(err));
      }
    } finally {
      setIsLoadingModal(false);
    }
  }

  async function handleStartCall(translatorId?: number) {
    console.log('Starting call');
    setCallApiError(null);
    setModal(false);

    if (!translatorId) {
      setCallApiError('Translator not specified');
      return;
    }

    if (!connected) {
      setCallApiError('Connection is not ready yet. Please try again in a moment.');
      return;
    }

    try {
      const res = await api.post('/call/create', {
        recipientId: translatorId,
        themeId: theme.id,
      });

      const callId = res.data?.callId ?? res.data?.id ?? res.data?.call?.id;
      if (callId) {
        await startCall(callId, translatorId);
      } else {
        setCallApiError('Call was created but no call id was returned.');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setCallApiError(err.message);
      } else {
        setCallApiError(String(err));
      }
    }
  }

  return (
    <>
      <div className="translators-page-header-container">
        <div className="inner-div">
          <img
            style={{ marginLeft: '24px', top: '69px', position: 'absolute' }}
            src="../../public/arrow-left.svg"
            alt="arrow-left"
            onClick={() => {
              navigate('/user-home-page/choose-topic');
            }}
          />
          <div className="logo">
            <img src="../../public/Logo-Container.svg" alt="Logo" />
          </div>
        </div>
      </div>
      <div className="translators-page-container">
        <label style={{ marginTop: '30px', marginBottom: '15px' }}>{t('selectedTopicLabel')}</label>
        <div className="theme-container">
          {theme ? (
            <>
              {theme.iconUrl ? (
                <img
                  src={`https://morago-api.habsida.net${theme.iconUrl}`}
                  style={{ marginBottom: '6px' }}
                  alt="icon"
                />
              ) : null}
              <span className="theme-text">{theme.name}</span>
            </>
          ) : (
            <div>{t('noSelectedTopicLabel')}</div>
          )}
        </div>
        <label style={{ marginTop: '29px', marginBottom: '20px' }}>{t('availableTranslatorsLabel')}</label>
        {isLoading && <p>{t('loading')}</p>}

        {translators.map((translator) => {
          return (
            <TranslatorCard
              key={translator.id}
              name={translator.nameWithInitials}
              themes="themes"
              rating={translator.averageRating}
              id={translator.id}
              onClick={() => {
                handleClick(translator.id);
              }}
            />
          );
        })}

        {apiError && <p style={{ color: '#B50000' }}>{apiError}</p>}

        {modal && (
          <div
            className="modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setModal(false);
              }
            }}
          >
            <div className="modal-content">
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  margin: '0 auto',
                  width: '87%',
                }}
              >
                <div style={{ width: '100%' }}>
                  {isLoadingModal ? (
                    <p>{t('loading')}</p>
                  ) : (
                    <>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '4px',
                        }}
                      >
                        <div
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: translator?.isOnline ? '#3AB500' : '#B50000',
                          }}
                        ></div>
                        <p style={{ fontWeight: '700', color: '#191D31', fontSize: '18px' }}>
                          {t('translator')} {translator?.firstName}
                        </p>
                      </div>
                      <div style={{ marginBottom: '15px' }}>
                        {translator?.themes.map((theme, index) => {
                          return (
                            <span key={theme.id} style={{ fontSize: '14px', color: '#A7A9B7' }}>
                              {theme.name}
                              {index !== translator.themes.length - 1 && ', '}
                            </span>
                          );
                        })}
                      </div>
                      <div
                        style={{
                          borderTop: '1.5px solid #F3F3F3',
                          borderRadius: '1px',
                          width: '100%',
                          margin: '0 auto',
                          marginBottom: '15px',
                        }}
                      ></div>

                      <div
                        style={{
                          marginLeft: '6px',
                          marginRight: '6px',
                          marginBottom: '15px',
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <TranslatorInfo
                          firstName={translator?.firstName}
                          lastName={translator?.lastName}
                          rating={translator?.averageRating}
                          hasRating={true}
                        />
                        <img
                          src={`../../public/user-pages-images/${translator?.isOnline ? 'call-icon' : 'call-icon-2'}.svg`}
                          alt="call icon"
                        />
                      </div>

                      <div
                        style={{
                          borderTop: '1.5px solid #F3F3F3',
                          borderRadius: '1px',
                          width: '100%',
                          margin: '0 auto',
                          marginBottom: '15px',
                        }}
                      ></div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '52px' }}>
                        <div>
                          <p
                            style={{
                              color: translator?.isOnline ? '#3AB500' : '#B50000',
                              fontSize: '14px',
                              fontWeight: '500',
                              marginBottom: '4px',
                            }}
                          >
                            {translator?.isOnline ? `${t('online')}` : `${t('offline')}`}
                          </p>
                          <p style={{ color: '#A7A9B7', fontSize: '12px', fontWeight: '500' }}>{t('availability')}</p>
                        </div>

                        <div>
                          <p
                            style={{
                              color: '#191D31',
                              fontSize: '14px',
                              fontWeight: '500',
                              marginBottom: '4px',
                            }}
                          >
                            {balance} {t('currency')}
                          </p>
                          <p style={{ color: '#A7A9B7', fontSize: '12px', fontWeight: '500' }}>
                            {balance && balance > 0 ? minutes : 0} {t('minutes')}
                          </p>
                        </div>
                      </div>

                      <Button
                        onClick={() => {
                          handleStartCall(translator?.id);
                        }}
                        text={translator?.isOnline ? `${t('callBtn')}` : `${t('notAvailableBtn')}`}
                        className="button"
                        style={{ background: translator?.isOnline ? '#3AB500' : '#C1C1C1' }}
                        disabled={translator?.isOnline ? false : true}
                      />
                      {callApiError && <p style={{ color: '#B50000' }}>{callApiError}</p>}
                    </>
                  )}

                  {errorModal && <p style={{ color: '#B50000' }}>{errorModal}</p>}
                </div>
              </div>
            </div>
          </div>
        )}
        <CallSession />
      </div>
    </>
  );
}
