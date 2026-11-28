import React from 'react';
import { Icon } from './Icon';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="m3-empty-state">
      <span className="m3-empty-icon">
        <Icon name={icon} size={28} />
      </span>
      <h3 className="t-title-medium" style={{ color: 'var(--md-sys-color-on-surface)' }}>
        {title}
      </h3>
      <p className="t-body-medium" style={{ margin: 0, maxWidth: 380 }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
