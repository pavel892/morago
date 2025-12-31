import Input from '../components/Input';
import Button from '../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { resetPasswordConfirm } from '../services/auth';
import { useState } from 'react';
import { useAuth } from '../context/Auth/useAuth';
import './../i18n';
import { useTranslation } from 'react-i18next';
import './passwordConfirmPage.css';

export default function PasswordConfirmPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { t } = useTranslation('recoveryPassword');

  type FormTypes = {
    password: string;
    passwordConfirm: string;
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormTypes>();

  const password = watch('password');
  const { resetToken } = useAuth();

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    setIsLoading(true);
    try {
      if (data.password === data.passwordConfirm) {
        await resetPasswordConfirm(data.password, resetToken);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="password-confirm-page-container">
      <div className="password-confirm-page-inner-container">
        <h1>{t('heading-third')}</h1>

        <h2>{t('text-second')}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <label htmlFor="password">{t('password')}</label>
          <br />
          <Input
            type="password"
            placeholder={t('password_input')}
            id="password"
            className={`input-password ${errors.password && 'onerror-input-password'}`}
            register={register('password', {
              required: t('error_msg'),
              minLength: {
                value: 9,
                message: t('error_msg'),
              },
            })}
          />
          {errors.password && <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.password.message}</p>}
          {apiError && <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
          <br />
          <br />
          <Input
            type="password"
            placeholder={t('password_confirm_input')}
            id="passwordConfirm"
            className={`input-passwordConfirm ${errors.passwordConfirm && 'onerror-input-passwordConfirm'} `}
            register={register('passwordConfirm', {
              required: t('error_msg'),
              validate: (val) => val === password || t('error_do_not_match'),
            })}
          />
          {errors.passwordConfirm && (
            <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.passwordConfirm.message}</p>
          )}
          {apiError && <p style={{ marginTop: '-30px', color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
          <br />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <Button text={isLoading ? t('logging_in_btn') : t('login_btn')} className="login-button" type="submit" />
          </div>
        </form>
      </div>
    </div>
  );
}
