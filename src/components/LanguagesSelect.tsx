import { useEffect, useState } from 'react';
import { getLanguages } from '../services/languages.service';
import type { Language } from '../services/languages.service';

type Props = {
  value: number[];
  onChange: (ids: number[]) => void;
};

export default function LanguagesSelect({ value, onChange }: Props) {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      setLoading(true);
      setLanguages(await getLanguages());
    } catch {
      setError('Failed to load languages');
    } finally {
      setLoading(false);
    }
  };

  const toggle = (id: number) => {
    onChange(
      value.includes(id)
        ? value.filter(v => v !== id)
        : [...value, id]
    );
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div className="languages-select">
      {languages.map(lang => (
        <label key={lang.id} className="checkbox-item">
          <input
            type="checkbox"
            checked={value.includes(lang.id)}
            onChange={() => toggle(lang.id)}
          />
          {lang.name}
        </label>
      ))}
    </div>
  );
}