import Input from '../components/Input';
import Button from '../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/Auth/useAuth';
import { useNavigate } from 'react-router-dom';
import './login.css';
import './../i18n';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export default function Login() {
  const [expectedRole, setExpectedRole] = useState<
    'ROLE_USER' | 'ROLE_TRANSLATOR'
  >('ROLE_USER');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const auth = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation('login');

  useEffect(() => {
    if (!auth?.token || !auth?.role) return;

    if (auth.role === 'ROLE_ADMIN') {
      navigate('/admin');
    } else if (auth.role === 'ROLE_USER') {
      navigate('/user-home-page');
    } else if (auth.role === 'ROLE_TRANSLATOR') {
      navigate('/translator-home-page');
    }
  }, [auth?.token, auth?.role, navigate]);

  type FormTypes = {
    phone: string;
    password: string;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormTypes>();

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    setIsLoading(true);
    setApiError(null);

    try {
      await auth.login(data, expectedRole);
    } catch (err: any) {
      setApiError(err?.message || 'Login error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="container-inner">
        <LanguageSwitcher />

        <h1>{t('login')}</h1>
        <h2>{t('description')}</h2>

        <div className="button-container">
          <Button
            onClick={() => setExpectedRole('ROLE_USER')}
            text={t('user_btn')}
            className={`role-button user-role-button ${
              expectedRole === 'ROLE_USER'
                ? 'role-button-onfocus'
                : 'role-button-no-focus'
            }`}
          />

          <Button
            onClick={() => setExpectedRole('ROLE_TRANSLATOR')}
            text={t('translator_btn')}
            className={`role-button translator-role-button ${
              expectedRole === 'ROLE_TRANSLATOR'
                ? 'role-button-onfocus'
                : 'role-button-no-focus'
            }`}
          />
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <label className="phone-number-label">
            {t('label_phoneInput')}
          </label>

          <Input
            type="tel"
            placeholder={t('placeholder_phoneInput')}
            className={`input-phone ${apiError && 'phone-input-onerror'}`}
            register={register('phone', {
              required: t('input_error_required'),
            })}
          />

          {errors.phone && (
            <p className="error-text">{errors.phone.message}</p>
          )}

          <label className="password-label">
            {t('label_passwordInput')}
          </label>

          <Input
            type="password"
            placeholder={t('label_passwordInput')}
            className={`input-password ${apiError && 'password-input-onerror'}`}
            register={register('password', {
              required: t('input_error_required'),
            })}
          />

          {errors.password && (
            <p className="error-text">{errors.password.message}</p>
          )}

          {apiError && <p className="error-text">{apiError}</p>}

          <div className="button-container-bottom">
            <Button
              text={isLoading ? t('logging_in_btn') : t('login_btn')}
              className="login-button"
              type="submit"
            />

            <Button
              text={t('register_btn')}
              className="register-button"
              onClick={() =>
                expectedRole === 'ROLE_USER'
                  ? navigate('/register-user')
                  : navigate('/register-translator')
              }
            />

            <Button
              text={t('forgotPassword_btn')}
              className="forgot-password-button"
              onClick={() => navigate('/recovery-password')}
            />
          </div>
        </form>
      </div>
    </div>
  );
}