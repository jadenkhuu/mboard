import { ButtonHTMLAttributes } from 'react';

type Variant = 'solid' | 'ghost';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({ variant = 'solid', className = '', ...rest }: Props) {
  const base = 'rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed';
  const styles =
    variant === 'solid'
      ? 'bg-ink text-paper hover:opacity-90'
      : 'bg-transparent border border-ghostBorder text-ink hover:bg-ghostBorder/10';
  return <button className={`${base} ${styles} ${className}`} {...rest} />;
}
