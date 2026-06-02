import { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: 'default' | 'filled';
}

export default function Pill({ children, variant = 'default', className = '', ...rest }: Props) {
  const base = 'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium';
  const styles =
    variant === 'filled'
      ? 'bg-ink text-paper'
      : 'bg-border text-inkLabel';
  return <span className={`${base} ${styles} ${className}`} {...rest}>{children}</span>;
}
