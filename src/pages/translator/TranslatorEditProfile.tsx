import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getThemes, uploadProfileImg } from '../../services/auth';
import './translatorEditProfile.css';

type Item = {
  id: number;
  name: string;
};

export default function TranslatorEditProfile() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState(''); 
  const [birthDate, setBirthDate] = useState(''); 
  const [topik, setTopik] = useState(''); 

  const [languages, setLanguages] = useState<Item[]>([]);
  const [themes, setThemes] = useState<Item[]>([]);

  const [selectedLanguages, setSelectedLanguages] = useState<number[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<number[]>([]);

  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/translator/profile')
      .then((res) => {
        const d = res.data;

        setFirstName(d.firstName || '');
        setLastName(d.lastName || '');
        setPhone(d.phone || '');

        const dob = d.dateOfBirth || d.birthDate || '';
        if (typeof dob === 'string' && dob.includes('T')) {
          setBirthDate(dob.slice(0, 10));
        } else {
          setBirthDate(dob || '');
        }

        setTopik(String(d.levelOfKorean ?? d.topikLevel ?? ''));

        const themeIds = Array.isArray(d.themes)
          ? d.themes.map((t: any) => (typeof t === 'number' ? t : t.id))
          : Array.isArray(d.themeIds)
            ? d.themeIds.map((x: any) => Number(x))
            : [];

        const languageIds = Array.isArray(d.languages)
          ? d.languages.map((l: any) => (typeof l === 'number' ? l : l.id))
          : Array.isArray(d.languageIds)
            ? d.languageIds.map((x: any) => Number(x))
            : [];

        setSelectedThemes(themeIds);
        setSelectedLanguages(languageIds);

        if (d.imageUrl) setPreview(d.imageUrl);
        if (d.avatarUrl) setPreview(d.avatarUrl);
      })
      .catch((e) => {
        console.error('LOAD PROFILE ERROR', e);
      });

    api
      .get('/api/languages')
      .then((res) => setLanguages(res.data))
      .catch((e) => console.error('LOAD LANGUAGES ERROR', e));

    api.get('/translator/themes')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setThemes(res.data);
        } else if (Array.isArray(res.data.content)) {
          setThemes(res.data.content);
        } else {
          setThemes([]);
        }
      })
      .catch((e) => {
        console.error('LOAD THEMES ERROR', e);
        setThemes([]);
      });
  }, []);

  const toggle = (
    id: number,
    list: number[],
    setList: React.Dispatch<React.SetStateAction<number[]>>
  ) => {
    setList(list.includes(id) ? list.filter((i) => i !== id) : [...list, id]);
  };

  const save = async () => {
  try {
    if (avatar) {
      const fd = new FormData();
      fd.append('file', avatar);
      await uploadProfileImg(fd);
    }

      const levelOfKorean = topik ? Number(topik) : 0;

      const dateOfBirth = birthDate || null;

      await api.patch('/translator', {
        firstName,
        lastName,
        levelOfKorean: Number(topik) || 0,
        dateOfBirth: birthDate || null,
        themeIds: selectedThemes,
        languageIds: selectedLanguages,
      });

      localStorage.setItem(
      'user',
      JSON.stringify({
        name: `${firstName} ${lastName}`,
        phone,
      })
    );

    navigate('/translator-profile');
  } catch (e: any) {
    console.error('SAVE PROFILE ERROR', e);
    console.error('DATA:', e?.response?.data);
    alert('Ошибка сохранения профиля');
  }
};

  return (
    <div className="tep-wrapper">
      {/* Avatar */}
      <div className="tep-avatar-box">
        {preview ? <img src={preview} className="tep-avatar-img" /> : <div className="tep-avatar-placeholder" />}

   <label className="tep-avatar-camera">
  <img
    src="/icons/camera.png"
    alt="change avatar"
    className="tep-camera-img"
  />
          
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setAvatar(file);
                setPreview(URL.createObjectURL(file));
              }
            }}
          />
        </label>
      </div>

      <label>Имя</label>
      <div className="tep-input-box">
        <span className="tep-icon">👤</span>
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Введите ваше имя" />
      </div>

      <label>Фамилия</label>
      <div className="tep-input-box">
        <span className="tep-icon">👤</span>
        <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Введите вашу фамилию" />
      </div>

      <label>Номер телефона</label>
      <div className="tep-input-box">
        <span className="tep-icon">📞</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Введите номер телефона" />
      </div>

      <label>Дата рождения</label>
      <div className="tep-input-box">
        <span className="tep-icon">📅</span>
        <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
      </div>

      <label>Уровень корейского языка (TOPIK)</label>
      <div className="tep-input-box">
        <span className="tep-icon">ℹ️</span>
        <input value={topik} onChange={(e) => setTopik(e.target.value)} placeholder="Введите уровень" />
      </div>

      <h3>Темы для перевода</h3>
      <div className="theme-list">
        {themes.map((t) => (
          <div
            key={t.id}
            className={`tep-theme-card ${selectedThemes.includes(t.id) ? 'active' : ''}`}
            onClick={() => toggle(t.id, selectedThemes, setSelectedThemes)}
          >
            <div className="tep-checkbox">{selectedThemes.includes(t.id) && '✓'}</div>
            <span>{(t as any).name || (t as any).title}</span>
          </div>
        ))}
      </div>

      <h3>Доступные языки перевода</h3>
      <div className="tep-language-list">
        {languages.map((l) => (
          <button
            key={l.id}
            type="button"
            className={selectedLanguages.includes(l.id) ? 'tep-lang-btn active' : 'tep-lang-btn'}
            onClick={() => toggle(l.id, selectedLanguages, setSelectedLanguages)}
          >
            {l.name}
          </button>
        ))}
      </div>

      <button className="tep-save-btn" onClick={save}>
        Сохранить
      </button>

      <p className="tep-policy-text">Нажимая кнопку, вы даете согласие на обработку персональных данных</p>
    </div>
  );
}