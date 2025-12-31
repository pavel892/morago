import { useEffect, useRef, useState } from 'react';
import Input from '../../components/Input';
import './categorySelection.css';
import Button from '../../components/Button';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import Theme from '../../components/Theme/Theme';

type CategoryType = {
  id: number;
  name: string;
  isActive: boolean;
};

type ThemeType = {
  id: number;
  name: string;
  categoryId: number;
  iconUrl: string | null;
};

export default function CategorySelection() {
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [openedTabs, setOpenedTabs] = useState<number[]>([]);
  const [themes, setThemes] = useState<ThemeType[]>([]);
  const [themesError, setThemesError] = useState<string | null>(null);
  const [descriptionModal, setDescriptionModal] = useState(false);
  const [clickedTheme, setClickedTheme] = useState<number | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<ThemeType | null>(null);
  const [inputValue, setInputValue] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const theme = themes.find((theme) => theme.id === clickedTheme);

  const themeName = theme ? theme.name : undefined;
  const { t } = useTranslation('userTopicsPage');
  const navigate = useNavigate();

  const filteredThemesArray = inputValue && themes.filter((theme) => theme.name.toLowerCase().includes(inputValue));

  function toggleTab(id: number) {
    if (!openedTabs.includes(id)) {
      setOpenedTabs((prevTabs) => {
        return [...prevTabs, id];
      });
    } else if (openedTabs.includes(id)) {
      setOpenedTabs((prevTabs) => {
        return prevTabs.filter((tab) => {
          return tab !== id;
        });
      });
    }
  }

  useEffect(() => {
    setIsLoading(true);
    async function fetchCategories() {
      try {
        const res = await api.get('/profile/categories');
        setCategories(res.data.content);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setCategoriesError(err.message);
        } else {
          setCategoriesError(String(err));
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchThemes() {
      try {
        const res = await api.get('/profile/themes');
        setThemes(res.data.defaultThemes);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setThemesError(err.message);
        } else {
          setThemesError(String(err));
        }
      }
    }
    fetchThemes();
  }, []);

  function handleThemeClick(id: number) {
    setDescriptionModal(true);

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      setDescriptionModal(false);
      timerRef.current = null;
    }, 3000);

    setClickedTheme(id);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInputValue(e.target.value);
  }

  return (
    <>
      <div className="topics-page-header-container">
        <div className="inner-div">
          <img
            style={{ marginLeft: '24px', top: '69px', position: 'absolute' }}
            src="../../public/arrow-left.svg"
            alt="arrow-left"
            onClick={() => {
              navigate('/user-home-page');
            }}
          />
          <div className="logo">
            <img src="../../public/Logo-Container.svg" alt="Logo" />
          </div>
        </div>
      </div>
      <div className="topics-page-container">
        <Input placeholder={t('inputPlaceholer')} id="searchTopic" onChange={handleChange} />
        <div className="themes open">
          {filteredThemesArray &&
            filteredThemesArray.length > 0 &&
            filteredThemesArray.map((theme) => {
              return (
                <Theme
                  key={theme.id}
                  name={theme.name}
                  iconUrl={theme.iconUrl}
                  id={theme.id}
                  isSelected={selectedTheme && selectedTheme.id === theme.id ? true : false}
                  onClick={() => {
                    handleThemeClick(theme.id);
                    if (selectedTheme && selectedTheme.id === theme.id) {
                      setSelectedTheme(null);
                    } else {
                      setSelectedTheme(theme);
                    }
                  }}
                />
              );
            })}
        </div>
        {categoriesError && <p style={{ color: '#B50000' }}>{categoriesError}</p>}
        {isLoading && <p>{t('loading')}</p>}
        <div style={{ marginLeft: '3%', marginBottom: '64px' }}>
          {categories.map((category) => {
            return (
              <div key={category.id}>
                <div
                  onClick={() => {
                    toggleTab(category.id);
                  }}
                  style={{ color: '#191D31', fontWeight: '700', marginBottom: '12px' }}
                >
                  {category.name} {'<'}
                </div>

                <div className={`themes ${openedTabs.includes(category.id) ? 'open' : ''}`}>
                  {themes
                    .filter((theme) => {
                      return theme.categoryId === category.id;
                    })
                    .map((theme) => {
                      return (
                        <Theme
                          key={theme.id}
                          name={theme.name}
                          iconUrl={theme.iconUrl}
                          id={theme.id}
                          isSelected={selectedTheme && selectedTheme.id === theme.id ? true : false}
                          onClick={() => {
                            handleThemeClick(theme.id);
                            if (selectedTheme && selectedTheme.id === theme.id) {
                              setSelectedTheme(null);
                            } else {
                              setSelectedTheme(theme);
                            }
                          }}
                        />
                      );
                    })}
                  {themesError && <p style={{ color: '#B50000' }}>{themesError}</p>}
                </div>
              </div>
            );
          })}
          {descriptionModal && <div className="theme-description">{themeName}</div>}
        </div>
        <Button
          text={t('nextBtn')}
          className="next-button"
          onClick={() => {
            navigate('/user-home-page/choose-translator', { state: { theme: selectedTheme } });
          }}
        />
      </div>
    </>
  );
}
