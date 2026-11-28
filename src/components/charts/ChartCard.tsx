import React from 'react';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';

export type ChartRange = '7D' | '30D' | '12W';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  range?: ChartRange;
  onRangeChange?: (range: ChartRange) => void;
  ranges?: ChartRange[];
  isEmpty?: boolean;
  emptyIcon?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  height?: number;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  range,
  onRangeChange,
  ranges = ['7D', '30D', '12W'],
  isEmpty = false,
  emptyIcon = 'bar_chart',
  emptyTitle = 'No data yet',
  emptyDescription = 'Log your first session to see this chart.',
  emptyAction,
  height = 240,
  headerRight,
  children,
}: ChartCardProps) {
  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <h3 className="t-title-medium">{title}</h3>
            {subtitle && (
              <p
                className="t-body-small"
                style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                {subtitle}
              </p>
            )}
          </div>

          <div className="sf-row" style={{ gap: 8 }}>
            {headerRight}
            {range && onRangeChange && (
              <div className="m3-segmented" role="group" aria-label={`${title} range`}>
                {ranges.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`m3-segmented-btn ${range === r ? 'selected' : ''}`}
                    style={{ minHeight: 34, padding: '0 10px', fontSize: 12 }}
                    onClick={() => onRangeChange(r)}
                    aria-pressed={range === r}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {isEmpty ? (
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        ) : (
          <div style={{ width: '100%', height, minWidth: 0 }}>{children}</div>
        )}
      </div>
    </Card>
  );
}
