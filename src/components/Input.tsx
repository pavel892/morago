import type { UseFormRegisterReturn } from 'react-hook-form';

type InputProps = {
  type?: string;
  placeholder?: string;
  style?: React.CSSProperties;
  id?: string;
  className?: string;
  register?: UseFormRegisterReturn;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  value?: number;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function Input({
  type,
  placeholder,
  style,
  id,
  className,
  register,
  onFocus,
  value,
  onChange,
}: InputProps) {
  return (
    <input
      onFocus={onFocus}
      type={type}
      autoComplete="off"
      placeholder={placeholder}
      style={style}
      id={id}
      className={className}
      value={value}
      onChange={onChange}
      {...register}
    />
  );
}
