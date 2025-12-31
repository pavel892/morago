import './Theme.css';

type ThemeProps = {
  name: string;
  iconUrl?: string | null;
  id: number;
  isSelected?: boolean;
  onClick?: (id: number) => void;
};

export default function Theme({ name, iconUrl, id, isSelected, onClick }: ThemeProps) {
  const imageSrc = iconUrl ? `https://morago-api.habsida.net${iconUrl}` : null;

  return (
    <div
      style={{ border: isSelected ? '2px solid #EB9412' : '' }}
      className="theme"
      onClick={() => {
        if (onClick) onClick(id);
      }}
    >
      {imageSrc ? <img src={imageSrc} alt="icon" /> : null}
      <p className="theme-text">{name}</p>
    </div>
  );
}
