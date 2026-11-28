import React from 'react';
import { Card } from './Card';
import { Icon } from './Icon';

interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon?: string;
  tone?: 'primary' | 'secondary' | 'tertiary';
  rightSlot?: React.ReactNode;
}

const TONE_MAP = {
  primary: {
    bg: 'var(--md-sys-color-primary-container)',
    fg: 'var(--md-sys-color-on-primary-container)',
  },
  secondary: {
    bg: 'var(--md-sys-color-secondary-container)',
    fg: 'var(--md-sys-color-on-secondary-container)',
  },
  tertiary: {
    bg: 'var(--md-sys-color-tertiary-container)',
    fg: 'var(--md-sys-color-on-tertiary-container)',
  },
} as const;

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  tone = 'primary',
  rightSlot,
}: StatCardProps) {
  const palette = TONE_MAP[tone];

  return (
    <Card variant="filled">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            className="t-label-medium"
            style={{
              color: 'var(--md-sys-color-on-surface-variant)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {icon && (
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  backgroundColor: palette.bg,
                  color: palette.fg,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name={icon} size={17} />
              </span>
            )}
            <span>{label}</span>
          </div>
          <div className="t-headline-medium" style={{ marginTop: 8, fontWeight: 500 }}>
            {value}
          </div>
          {subtitle && (
            <div
              className="t-body-small"
              style={{
                marginTop: 2,
                color: 'var(--md-sys-color-on-surface-variant)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={subtitle}
            >
              {subtitle}
            </div>
          )}
        </div>
        {rightSlot}
      </div>
    </Card>
  );
}
