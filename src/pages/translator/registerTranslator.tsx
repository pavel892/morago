import Input from '../../components/Input';
import Button from '../../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/Auth/useAuth';
import { useEffect, useState } from 'react';
import { translatorRegister } from '../../services/auth';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import './registerTranslator.css';

export default function RegisterTranslator() {
  type FormTypes = {
    phone: string;
    password: string;
    passwordConfirm: string;
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormTypes>();

  const [pwdInputType, setPwdInputType] = useState('password');
  const [confirmPwdInputType, setConfirmPwdInputType] = useState('password');

  const phone = watch('phone');
  const password = watch('password');
  const passwordConfirm = watch('passwordConfirm');

  const isFilledPhone = !!phone?.trim();
  const isFilledPassword = !!password?.trim();
  const isFilledConfirm = !!passwordConfirm?.trim();
  const isAllFilled = isFilledPhone && isFilledPassword && isFilledConfirm;

  const navigate = useNavigate();
  const auth = useAuth();
  const { t } = useTranslation('translatorRegistration');

  useEffect(() => {
    if (auth?.phone && auth?.role === 'ROLE_USER') {
      navigate('/user-home-page');
    } else if (auth?.phone && auth?.role === 'ROLE_TRANSLATOR') {
      navigate('/translator-home-page');
    }
  }, [auth?.phone, auth?.role, navigate]);

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    await translatorRegister(data);
    navigate('/complete-profile');
  };

  const togglePassword = () => {
    if (pwdInputType === 'password') {
      setPwdInputType('text');
    } else {
      setPwdInputType('password');
    }
  };

  const toggleConfirmPassword = () => {
    if (confirmPwdInputType === 'password') {
      setConfirmPwdInputType('text');
    } else {
      setConfirmPwdInputType('password');
    }
  };

  return (
    <div className="register-translator-container">
      <div className="inner-container">
        <h1>{t('heading')}</h1>
        <h2>{t('text')}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <label htmlFor="phone">{t('label_phoneInput')}</label>
          <br />
          <Input
            type="tel"
            placeholder={t('placeholder_phoneInput')}
            id="phone"
            className={`input-phone ${errors.phone && 'onerror-input-phone'}`}
            register={register('phone', {
              required: t('input_error'),
              pattern: {
                value: /^\+?\d{11,20}$/,
                message: t('input_error'),
              },
            })}
          />
          {errors.phone && (
            <p style={{ marginTop: '-10px', color: '#B50000', fontSize: '14px' }}>{errors.phone.message}</p>
          )}

          <br />
          <label htmlFor="password">{t('password')}</label>
          <br />
          <div style={{ position: 'relative' }}>
            <Input
              type={pwdInputType}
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

            <img
              src={`${errors.password ? '../../public/eye-error.svg' : pwdInputType === 'password' ? '../../public/eye.svg' : '../../public/eye-show.svg'}`}
              alt="eye icon"
              style={{ position: 'absolute', right: '0.875rem', top: '14.5px' }}
              onClick={togglePassword}
            />
          </div>
          {errors.password && <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.password.message}</p>}
          <br />
          <div style={{ position: 'relative' }}>
            <Input
              type={confirmPwdInputType}
              placeholder={t('password_confirm_input')}
              id="passwordConfirm"
              className={`input-passwordConfirm ${errors.passwordConfirm && 'onerror-input-passwordConfirm'} `}
              register={register('passwordConfirm', {
                required: t('error_msg'),
                validate: (val) => val === password || t('error_do_not_match'),
              })}
            />

            <img
              src={`${errors.passwordConfirm ? '../../public/eye-error.svg' : confirmPwdInputType === 'password' ? '../../public/eye.svg' : '../../public/eye-show.svg'}`}
              alt="eye icon"
              style={{ position: 'absolute', right: '0.875rem', top: '14.5px' }}
              onClick={toggleConfirmPassword}
            />
          </div>
          {errors.passwordConfirm && (
            <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.passwordConfirm.message}</p>
          )}

          <div className="buttons-container">
            <Button
              text={t('register_btn')}
              className="first-button"
              style={{ background: !isAllFilled ? '#C1C1C1' : '#EB9412' }}
              disabled={!isAllFilled}
              type="submit"
            />
            <Button text={t('have_account')} className="second-button" onClick={() => navigate('/login')} />
          </div>
        </form>
      </div>

      <div className="bottom-container">
        <p>{t('confirm_msg')}</p>
      </div>
    </div>
  );
}
