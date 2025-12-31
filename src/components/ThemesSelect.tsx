import { useEffect, useState } from 'react';
import { getTranslatorThemes } from '../services/themes.service';
import type { Theme } from '../services/themes.service';

type Props = {
  value: number[];
  onChange: (ids: number[]) => void;
};

export default function ThemesSelect({ value, onChange }: Props) {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      setLoading(true);
      setThemes(await getTranslatorThemes());
    } catch {
      setError('Failed to load themes');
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
    <div className="themes-select">
      {themes.map(theme => (
        <label key={theme.id} className="checkbox-item">
          <input
            type="checkbox"
            checked={value.includes(theme.id)}
            onChange={() => toggle(theme.id)}
          />
          {theme.name}
        </label>
      ))}
    </div>
  );
}