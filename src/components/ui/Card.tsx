import { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({ children, className = '', ...rest }: Props) {
  return (
    <div className={`bg-paper rounded-2xl shadow-soft border border-border ${className}`} {...rest}>
      {children}
    </div>
  );
}
