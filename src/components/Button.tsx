type ButtonProps = {
  text: string;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};

export default function Button({ text, style, className, onClick, type = 'button', disabled = false }: ButtonProps) {
  return (
    <button style={style} className={className} onClick={onClick} type={type} disabled={disabled}>
      {text}
    </button>
  );
}
