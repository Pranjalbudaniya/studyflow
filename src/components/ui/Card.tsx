import React from 'react';
import './ui.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'filled' | 'outlined';
  interactive?: boolean;
  children: React.ReactNode;
}

export function Card({
  variant = 'elevated',
  interactive = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`m3-card m3-card--${variant} ${interactive ? 'm3-card--interactive' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
