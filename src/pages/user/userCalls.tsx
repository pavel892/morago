import './userCalls.css';
import Button from '../../components/Button';
import { useEffect, useState } from 'react';
import TranslatorInfo from '../../components/TranslatorInfo/TranslatorInfo';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';

export default function UserCalls() {
  const [callsType, setCallsType] = useState('All');
  const [modal, setModal] = useState<boolean>(false);
  const [balance, setBalance] = useState<number | null>(null);

  const minutes = balance && balance / 5000;
  const { t } = useTranslation('userCalls');

  useEffect(() => {
    async function fetchBalance() {
      const res = await api.get('/profile/balance');
      const balance = res.data;
      setBalance(balance);
    }
    fetchBalance();
  }, []);
  return (
    <>
      <div className="user-calls-header-container">
        <div className="inner-div">
          <div className="logo">
            <img src="../../public/Logo-Container.svg" alt="Logo" />
          </div>
        </div>
      </div>
      <div className="user-calls-container">
        <div className="user-calls-button-container">
          <Button
            onClick={() => {
              setCallsType('All');
            }}
            text={t('all_tab')}
            className={`calls-type-button all-calls-type-button ${callsType === 'All' ? 'calls-type-button-onfocus' : 'calls-type-button-no-focus'}`}
          />
          <Button
            onClick={() => {
              setCallsType('Missed');
            }}
            text={t('missed_tab')}
            className={`calls-type-button missed-calls-type-button ${callsType === 'Missed' ? 'calls-type-button-onfocus' : 'calls-type-button-no-focus'}`}
          />
        </div>
        <p
          style={{
            color: '#191D31',
            fontWeight: '600',
            fontSize: '30px',
            marginBottom: '20px',
          }}
        >
          {t('recent_label')}
        </p>
        {callsType === 'All' && (
          <div>
            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>

            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>

            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>

            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>
          </div>
        )}

        {callsType === 'Missed' && (
          <div>
            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>

            <div
              style={{
                border: '1px solid #F3F3F3',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
              }}
              onClick={() => {
                setModal(true);
              }}
            >
              <TranslatorInfo name="Name" themes="themes" />
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#B50000',
                  borderRadius: '50%',
                  marginRight: '30%',
                  marginBottom: '4.5%',
                }}
              ></div>
              <div
                style={{
                  color: '#A7A9B7',
                  fontSize: '14px',
                }}
              >
                <p>05.05.2022</p>
                <p>15 minutes</p>
              </div>
            </div>
          </div>
        )}

        {modal && (
          <div
            className="user-calls-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setModal(false);
              }
            }}
          >
            <div className="user-calls-modal-content">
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
                        background: '#B50000',
                      }}
                    ></div>
                    <p style={{ fontWeight: '700', color: '#191D31', fontSize: '18px' }}>Name</p>
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <p
                      style={{
                        fontSize: '14px',
                        color: '#A7A9B7',
                      }}
                    >
                      Themes
                    </p>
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
                    <TranslatorInfo name="Name" rating={4.9} hasRating={true} />
                    <img src="../../public/user-pages-images/call-icon-2.svg" alt="call icon" />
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
                      <p style={{ color: '#B50000', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {t('offline')}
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
                  <Button text={t('notAvailableBtn')} className="button" style={{ background: '#C1C1C1' }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
