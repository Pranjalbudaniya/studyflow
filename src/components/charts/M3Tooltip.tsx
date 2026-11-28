interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface M3TooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valueSuffix?: string;
  nameMap?: Record<string, string>;
}

export function M3Tooltip({
  active,
  payload,
  label,
  valueSuffix = '',
  nameMap,
}: M3TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const visibleItems = payload.filter(
    (entry) => typeof entry.value === 'number' && entry.value > 0,
  );
  const items = visibleItems.length > 0 ? visibleItems : payload;

  return (
    <div
      style={{
        backgroundColor: 'var(--md-sys-color-inverse-surface)',
        color: 'var(--md-sys-color-inverse-on-surface)',
        padding: '8px 12px',
        borderRadius: 'var(--md-sys-shape-corner-small)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        maxWidth: 240,
      }}
    >
      {label && (
        <div className="t-label-medium" style={{ marginBottom: 4, opacity: 0.9 }}>
          {label}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map((item, idx) => {
          const displayName =
            (item.dataKey && nameMap?.[item.dataKey]) || item.name || item.dataKey || '';
          return (
            <div
              key={`${displayName}_${idx}`}
              className="t-body-small"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {item.color && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    flexShrink: 0,
                  }}
                />
              )}
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayName}
              </span>
              <strong>
                {item.value}
                {valueSuffix}
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}
