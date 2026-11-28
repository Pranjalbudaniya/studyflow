import React from 'react';
import { Icon } from './Icon';
import './ui.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'danger';
  size?: 'md' | 'sm';
  icon?: string;
  children: React.ReactNode;
}

export function Button({
  variant = 'filled',
  size = 'md',
  icon,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`m3-btn m3-btn--${variant} ${size === 'sm' ? 'm3-btn--sm' : ''} m3-interactive ${className}`.trim()}
      {...rest}
    >
      {!disabled && <md-ripple />}
      {icon && <Icon name={icon} size={size === 'sm' ? 18 : 20} />}
      <span>{children}</span>
    </button>
  );
}
