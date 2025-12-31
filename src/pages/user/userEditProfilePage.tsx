import { useNavigate } from 'react-router-dom';
import './userEditProfilePage.css';
import Input from '../../components/Input';
import { useForm, type SubmitHandler } from 'react-hook-form';
import Button from '../../components/Button';
import api from '../../services/api';
import { useState } from 'react';
import '../../i18n';
import { useTranslation } from 'react-i18next';

type UserEditProfilePageFormTypes = {
  lastName: string;
  firstName: string;
};

export default function UserEditProfilePage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const { t } = useTranslation('userProfile');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserEditProfilePageFormTypes>();

  const onSubmit: SubmitHandler<UserEditProfilePageFormTypes> = async (data) => {
    setIsLoading(true);
    try {
      await api.put('/user', {
        firstName: data.firstName,
        lastName: data.lastName,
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

  return (
    <div className="user-edit-profile-page-container">
      <div
        style={{ display: 'flex', alignItems: 'center', marginTop: '69px', marginBottom: '30px', position: 'relative' }}
      >
        <div
          onClick={() => {
            navigate('/user-profile');
          }}
          className="user-edit-profile-page-back-btn"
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
          {t('edit_profile_heading')}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <label
          htmlFor="lastName"
          style={{
            fontWeight: '600',
            color: '#191D31',
          }}
        >
          {t('last_name_label')}
        </label>
        <Input
          placeholder={t('last_name_input_placeholder')}
          id="lastName"
          className="user-edit-profile-input-lastName"
          register={register('lastName', {
            required: t('field_required'),
          })}
        />
        {errors.lastName && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.lastName.message}
          </p>
        )}

        <label
          htmlFor="firstName"
          style={{
            fontWeight: '600',
            color: '#191D31',
          }}
        >
          {t('first_name_label')}
        </label>
        <Input
          placeholder={t('first_name_input_placeholder')}
          id="firstName"
          className="user-edit-profile-input-firstName"
          register={register('firstName', {
            required: t('field_required'),
          })}
        />

        {errors.firstName && (
          <p style={{ marginTop: '-15px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.firstName.message}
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
