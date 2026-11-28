import React from 'react';
import { ICON_PATHS } from './iconPaths';

interface IconProps {
  name: string;
  filled?: boolean;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  'aria-hidden'?: boolean;
}

export function Icon({
  name,
  filled = false,
  size = 24,
  className = '',
  style,
  'aria-hidden': ariaHidden = true,
}: IconProps) {
  const path = ICON_PATHS[name];
  if (path) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        className={className}
        style={{ display: 'inline-block', flexShrink: 0, ...style }}
        aria-hidden={ariaHidden}
      >
        <path d={path} />
      </svg>
    );
  }

  return (
    <span
      className={`material-symbols-rounded ${filled ? 'filled' : ''} ${className}`.trim()}
      style={{
        fontSize: size,
        width: size,
        height: size,
        overflow: 'hidden',
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${size <= 20 ? 20 : size >= 40 ? 40 : 24}`,
        ...style,
      }}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
}
