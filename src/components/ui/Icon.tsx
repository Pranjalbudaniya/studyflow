import React from 'react';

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
  return (
    <span
      className={`material-symbols-rounded ${filled ? 'filled' : ''} ${className}`.trim()}
      style={{
        fontSize: size,
        width: size,
        height: size,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${size <= 20 ? 20 : size >= 40 ? 40 : 24}`,
        ...style,
      }}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
}
