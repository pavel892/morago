import { useTranslation } from 'react-i18next';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const switchLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div style={{ marginTop: 20 }}>
      <button onClick={() => switchLanguage('en')} style={{ marginRight: 10 }}>
        English
      </button>
      <button onClick={() => switchLanguage('ru')}>Русский</button>
    </div>
  );
};
