import { useNavigate } from 'react-router-dom';
import './userChangePasswordPage.css';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import Input from '../../components/Input';
import Button from '../../components/Button';
import api from '../../services/api';
import '../../i18n';
import { useTranslation } from 'react-i18next';

type UserChangePasswordPageFormTypes = {
  currentPassword: string;
  newPassword: string;
  repeatNewPassword: string;
};

export default function UserChangePasswordPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [pwdInputType, setPwdInputType] = useState('password');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<UserChangePasswordPageFormTypes>();

  const navigate = useNavigate();

  const newPassword = watch('newPassword');

  const { t } = useTranslation('userProfile');

  const onSubmit: SubmitHandler<UserChangePasswordPageFormTypes> = async (data) => {
    setIsLoading(true);
    try {
      await api.post('/profile/password/update', {
        oldPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.repeatNewPassword,
      });
      navigate('/user-profile');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError(t('unknown_error'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => {
    if (pwdInputType === 'password') {
      setPwdInputType('text');
    } else {
      setPwdInputType('password');
    }
  };
  return (
    <div className="user-change-password-page-container">
      <div
        style={{ display: 'flex', alignItems: 'center', marginTop: '69px', marginBottom: '30px', position: 'relative' }}
      >
        <div
          onClick={() => {
            navigate('/user-profile');
          }}
          className="user-change-password-page-back-btn"
        >
          <img src="../../../public/arrow.svg" alt="arrow" />
        </div>

        <p
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            fontWeight: '600',
          }}
        >
          {t('change_password_heading')}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <label htmlFor="currentPassword" style={{ fontWeight: '600', color: '#191D31' }}>
          {t('current_password_label')}
        </label>
        <div className="input-wrapper">
          <Input
            type={pwdInputType}
            placeholder={t('current_password_input_placeholder')}
            id="currentPassword"
            className={`user-change-password-input-current-password ${errors.currentPassword && 'user-change-password-input-current-password-on-error'}`}
            register={register('currentPassword', {
              required: t('field_required'),
              minLength: {
                value: 9,
                message: t('error_password_length'),
              },
            })}
          />

          <img
            src={`${errors.currentPassword ? '../../../public/eye-error.svg' : pwdInputType === 'password' ? '../../../public/eye.svg' : '../../../public/eye-show.svg'}`}
            alt="eye icon"
            style={{ position: 'absolute', right: '0.875rem', top: '24px' }}
            onClick={togglePassword}
          />
        </div>
        {errors.currentPassword && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.currentPassword.message}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '30px' }}>
          <p
            style={{ fontSize: '14px', color: '#A7A9B7' }}
            onClick={() => {
              navigate('/recovery-password');
            }}
          >
            {t('forgot_password_btn')}
          </p>
        </div>

        <label htmlFor="newPassword" style={{ fontWeight: '600', color: '#191D31' }}>
          {t('new_password_label')}
        </label>
        <Input
          placeholder={t('new_password_input_placeholder')}
          id="newPassword"
          className={`user-change-password-input-new-password ${errors.newPassword && 'user-change-password-input-new-password-on-error'}`}
          register={register('newPassword', {
            required: t('field_required'),
            minLength: {
              value: 9,
              message: t('error_password_length'),
            },
          })}
        />

        {errors.newPassword && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.newPassword.message}
          </p>
        )}

        <label htmlFor="repeatNewPassword" style={{ fontWeight: '600', color: '#191D31' }}>
          {t('repeat_new_password_label')}
        </label>
        <Input
          placeholder={t('repeat_new_password_placeholder')}
          id="repeatNewPassword"
          className={`user-change-password-input-repeat-new-password ${errors.repeatNewPassword && 'user-change-password-input-repeat-new-password-on-error'}`}
          register={register('repeatNewPassword', {
            required: t('field_required'),
            validate: (val) => val === newPassword || t('error_passwords_do_not_match'),
          })}
        />

        {errors.repeatNewPassword && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.repeatNewPassword.message}
          </p>
        )}

        {apiError && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>{apiError}</p>
        )}

        <Button text={isLoading ? t('loading') : t('save_changes_btn')} className="save-btn" type="submit" />
      </form>
    </div>
  );
}
