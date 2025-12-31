import Input from '../components/Input';
import Button from '../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Auth/useAuth';
import { resetPasswordVerify } from '../services/auth';
import '../i18n';
import { useTranslation } from 'react-i18next';
import './verificationPage.css';

export default function VerificationPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [modal, setModal] = useState<boolean>(false);

  const navigate = useNavigate();
  const auth = useAuth();
  const { phone } = useAuth();
  const { t } = useTranslation('recoveryPassword');

  type FormTypes = {
    code: string;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormTypes>();

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    setIsLoading(true);
    try {
      const res = await resetPasswordVerify(phone, data.code);
      setModal(true);
      auth.setResetToken(res);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(t('invalid_code'));
      } else {
        setApiError('Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="verification-page-container">
      <div
        onClick={() => {
          navigate('/recovery-password');
        }}
        className="back-button"
      >
        <img src="../../public/arrow.svg" alt="arrow" />
      </div>
      <div className="inner-container">
        <h1>{t('heading-second')}</h1>
        <h2>{t('text')}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Input
            onFocus={() => setApiError(null)}
            type="number"
            id="code"
            register={register('code', { required: t('invalid_code') })}
          />
          {errors.code && (
            <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{errors.code.message}</p>
          )}
          {apiError && <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
          <br />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
            }}
          >
            <Button text={isLoading ? t('loading') : t('confirm-btn')} className="confirm-button" type="submit" />
            <p
              style={{
                fontSize: '14px',
                color: '#A7A9B7',
                alignSelf: 'center',
              }}
            >
              {t('error')}
            </p>
          </div>
        </form>
      </div>
      {modal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <img className="modal-image" src="../../public/Image-container.svg" alt="image" />
            <div className="modal-gradient">
              <div className="modal-text">
                <p className="modal-title">{t('modal-heading')}</p>
                <p className="modal-text-content">{t('modal-text')}</p>
              </div>
              <div className="modal-button">
                <Button
                  text="OK"
                  className="confirm-button-modal"
                  onClick={() => {
                    navigate('/recovery-password/password-confirm');
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
