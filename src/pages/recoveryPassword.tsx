import Input from '../components/Input';
import Button from '../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPasswordRequest } from '../services/auth';
import { useAuth } from '../context/Auth/useAuth';
import '../i18n';
import { useTranslation } from 'react-i18next';
import './recoveryPassword.css';

export default function RecoveryPassword() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const navigate = useNavigate();
  const auth = useAuth();
  const { t } = useTranslation('recoveryPassword');

  type FormTypes = {
    phone: string;
  };
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormTypes>();

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    setIsLoading(true);
    auth.setPhone(data.phone);
    try {
      await resetPasswordRequest(data.phone);
      navigate('/recovery-password/verification');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(t('input_error'));
      } else {
        setApiError('Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="recovery-password-container">
      <div className="inner-container">
        <h1>{t('heading')}</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <label htmlFor="phone">{t('label_phoneInput')}</label>
          <br />
          <Input
            onFocus={() => setApiError(null)}
            type="tel"
            placeholder={t('placeholder_phoneInput')}
            id="phone"
            className={`input-phone ${apiError && 'onerror-input-phone'} ${errors.phone && 'onerror-input-phone'}`}
            register={register('phone', { required: t('input_error') })}
          />
          {errors.phone && (
            <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{errors.phone.message}</p>
          )}
          {apiError && <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
          <br />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <Button
              text={isLoading ? t('loading') : t('resetPassword-btn')}
              className="reset-password-button"
              type="submit"
            />
            <Button text={t('back-btn')} className="back-button" onClick={() => navigate('/login')} />
          </div>
        </form>
      </div>
    </div>
  );
}
