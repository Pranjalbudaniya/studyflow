import React from 'react';
import { Card } from './Card';
import { Icon } from './Icon';

interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon?: string;
  rightSlot?: React.ReactNode;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  rightSlot,
}: StatCardProps) {
  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            className="t-label-medium"
            style={{
              color: 'var(--md-sys-color-on-surface-variant)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {icon && <Icon name={icon} size={16} style={{ color: 'var(--md-sys-color-primary)' }} />}
            <span>{label}</span>
          </div>
          <div className="t-headline-small" style={{ marginTop: 6, fontWeight: 500 }}>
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
