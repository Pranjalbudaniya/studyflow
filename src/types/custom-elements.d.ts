import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type WebComponentProps<T = HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T> & {
  disabled?: boolean;
  type?: string;
  value?: string | number;
  selected?: boolean;
  checked?: boolean;
  indeterminate?: boolean;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  variant?: string;
  size?: string;
  lowered?: boolean;
  'aria-label'?: string;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': WebComponentProps;
      'md-filled-tonal-button': WebComponentProps;
      'md-outlined-button': WebComponentProps;
      'md-text-button': WebComponentProps;
      'md-icon-button': WebComponentProps;
      'md-fab': WebComponentProps;
      'md-switch': WebComponentProps;
      'md-checkbox': WebComponentProps;
      'md-slider': WebComponentProps;
      'md-linear-progress': WebComponentProps;
      'md-circular-progress': WebComponentProps;
      'md-ripple': WebComponentProps;
      'md-focus-ring': WebComponentProps;
    }
  }
}

export {};
