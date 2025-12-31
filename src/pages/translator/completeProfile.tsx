import Input from '../../components/Input';
import Button from '../../components/Button';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useEffect, useState, useRef } from 'react';
import { completeTranslatorProfile, getThemes, uploadProfileImg } from '../../services/auth';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import './completeProfile.css';

type LanguagesType = {
  id: number;
  name: string;
};

type ThemesType = {
  id: number;
  name: string;
};

export default function CompleteProfile() {
  const [languages, setLanguages] = useState<LanguagesType[]>([]);
  const [themes, setThemes] = useState<ThemesType[]>([]);
  const [checkedThemes, setCheckedThemes] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [profileImg, setProfileImg] = useState<string | null>(null);
  const [profileImgUrl, setProfileImgUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  const { t } = useTranslation('translatorRegistration');

  const onSubmit: SubmitHandler<FormTypes> = async (data) => {
    await completeTranslatorProfile(data, profileImgUrl);
    const formData = new FormData();
    formData.append('file', data.profileImg[0]);
    const res = await uploadProfileImg(formData);
    setProfileImgUrl(res);
    navigate('/login');
  };

  useEffect(() => {
    async function fetchLanguagesList() {
      try {
        setLoading(true);
        setApiError(null);
        const res = await api.get('api/languages');

        setLanguages(res.data);
      } catch (err: unknown) {
        if (err instanceof Error) throw new Error(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchLanguagesList();
  }, []);

  useEffect(() => {
    async function fetchThemesList() {
      const res = await getThemes();
      setThemes(res);
    }
    fetchThemesList();
  }, []);

  type FormTypes = {
    firstName: string;
    lastName: string;
    phone: string;
    profileImg: FileList;
    dateOfBirth: Date;
    levelOfKorean: number;
    languages: string[];
    themes: string[];
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormTypes>({
    defaultValues: {
      languages: [],
    },
  });

  const handleCheckTheme = (theme: string) => {
    setCheckedThemes((prev) => {
      if (prev.includes(theme)) {
        return prev.filter((el) => el !== theme);
      } else {
        return [...prev, theme];
      }
    });
  };

  const firstName = watch('firstName');
  const lastName = watch('lastName');
  const dateOfBirth = watch('dateOfBirth');
  const levelOfKorean = watch('levelOfKorean');
  const languageSelected = watch('languages') || [];

  const isFilledFirstName = !!firstName?.trim();
  const isFilledLastName = !!lastName?.trim();
  const isFilledDateOfBirth = Boolean(dateOfBirth);
  const isFilledLevelOfKorean = Boolean(levelOfKorean);
  const isFilledLanguageSelected = languageSelected.length !== 0;
  const isAllFilled =
    isFilledFirstName && isFilledLastName && isFilledDateOfBirth && isFilledLevelOfKorean && isFilledLanguageSelected;

  const imgFile = watch('profileImg');

  useEffect(() => {
    if (imgFile && imgFile.length > 0) {
      const objectUrl = URL.createObjectURL(imgFile[0]);
      setProfileImg(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [imgFile]);

  return (
    <div className="complete-profile-container">
      <div className="inner-container">
        <h1>{t('complete_profile_label')}</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="upload-image-container">
            <div>
              {profileImg ? <img src={profileImg} alt="profile image" /> : <div className="no-profile-image"></div>}
              <input
                type="file"
                id="profileImg"
                {...register('profileImg')}
                ref={(e) => {
                  register('profileImg').ref(e);
                  inputRef.current = e;
                }}
                style={{ display: 'none' }}
              />
              <div onClick={() => inputRef.current?.click()} className="camera-icon">
                <img src="../../public/camera.svg" alt="camera" />
              </div>
            </div>
          </div>

          <label htmlFor="firstName" className="form-label">
            {t('firstName')}
          </label>
          <br />
          <Input
            placeholder={t('firstName_input_placeholder')}
            id="firstName"
            className={`input-firstName ${errors.firstName && 'onerror-input'}`}
            register={register('firstName', {
              required: t('required_input'),
            })}
          />

          <label htmlFor="lastName" className="form-label">
            {t('lastName')}
          </label>
          <br />
          <Input
            placeholder={t('lastName_input_placeholder')}
            id="lastName"
            className={`input-lastName ${errors.lastName && 'onerror-input'}`}
            register={register('lastName', {
              required: t('required_input'),
            })}
          />

          <label htmlFor="phone" className="form-label">
            {t('label_phoneInput')}
          </label>
          <br />
          <Input
            type="tel"
            placeholder={t('placeholder_phoneInput')}
            id="phone"
            className={`input-phone ${errors.phone && 'onerror-input'}`}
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

          <label htmlFor="dateOfBirth" className="form-label">
            {t('dateOfBirth')}
          </label>
          <br />
          <Input
            type="date"
            placeholder={t('dateOfBirth_input_placeholder')}
            id="dateOfBirth"
            className={`input-birthDate ${errors.dateOfBirth && 'onerror-input'}`}
            register={register('dateOfBirth', {
              required: t('required_input'),
            })}
          />

          <label htmlFor="levelOfKorean" className="form-label">
            {t('levelOfKorean')}
          </label>
          <br />
          <Input
            type="number"
            placeholder={t('levelOfKorean_input_placeholder')}
            id="levelOfKorean"
            className={`input-levelOfKorean ${errors.levelOfKorean && 'onerror-input'}`}
            register={register('levelOfKorean', {
              required: t('required_input'),
              min: { value: 0, message: t('minumum') },
              max: { value: 6, message: t('maximum') },
            })}
          />
          {errors.levelOfKorean && <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.levelOfKorean.message}</p>}

          <label className="form-label">{t('topicsForTranslation')}</label>
          <br />
          {themes.map((theme) => {
            return (
              <div key={theme.id}>
                <label className="theme">
                  <input
                    type="checkbox"
                    value={theme.id}
                    {...register('themes', {
                      validate: (v) => v.length > 0 || 'Choose at least one topic',
                    })}
                    className="theme-input"
                    checked={checkedThemes.includes(theme.name)}
                    onChange={() => handleCheckTheme(theme.name)}
                  />
                  <span
                    style={{
                      borderColor: checkedThemes.includes(theme.name) ? '#FF9228' : '#191D31',
                    }}
                    className="checkbox"
                  >
                    {checkedThemes.includes(theme.name) && (
                      <svg width="10" height="7" viewBox="0 0 10 7" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M9.07026 1.07026L4.77733 5.36319C4.38681 5.75371 3.75364 5.75371 3.36312 5.36319L0.999966 3.00003"
                          stroke="#FF9228"
                          stroke-width="1.5"
                          stroke-linecap="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="theme-name">{theme.name}</span>
                </label>
              </div>
            );
          })}

          <div className="divider" style={{ borderWidth: '0.5px', borderRadius: '0.5px' }}></div>

          <label className="form-label">{t('availableTranslationLanguagesLabel')}</label>
          <br />
          {loading && <p>Loading...</p>}

          <div className="languages-input">
            {languages.map((language) => {
              const isSelected = languageSelected?.includes(language.id.toString());

              return (
                <label
                  key={language.id}
                  className={`languages-input-label ${isSelected ? 'languages-input-label-selected' : 'languages-input-label-not-selected'}`}
                >
                  <Input
                    type="checkbox"
                    value={language.id}
                    register={register('languages', {
                      validate: (v) => v.length > 0 || 'Choose at least one language',
                    })}
                    style={{ display: 'none' }}
                  />
                  {language.name}
                </label>
              );
            })}
          </div>
          {errors.languages && <p style={{ color: '#B50000', fontSize: '14px' }}>{errors.languages.message}</p>}
          {apiError && <p style={{ color: '#B50000', fontSize: '14px' }}>{apiError}</p>}
          <Button
            text={t('save_btn')}
            className="save-button"
            style={{ backgroundColor: !isAllFilled ? '#C1C1C1' : '#EB9412' }}
            type="submit"
            disabled={!isAllFilled}
          />
        </form>
      </div>

      <div className="bottom-container">
        <p>{t('confirm_msg')}</p>
      </div>
    </div>
  );
}
