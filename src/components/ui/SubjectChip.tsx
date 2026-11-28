import { harmonizeSubjectColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { Subject } from '../../types';
import { Icon } from './Icon';

interface SubjectChipProps {
  subject?: Subject;
  compact?: boolean;
}

export function SubjectChip({ subject, compact = false }: SubjectChipProps) {
  const { colors } = useTheme();
  const color = subject
    ? harmonizeSubjectColor(subject.color, colors.primary)
    : '#787579';
  const label = subject ? subject.name : 'Deleted subject';
  const icon = subject ? subject.icon : 'help_outline';

  return (
    <span
      className="t-label-medium"
      title={label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: compact ? '2px 8px' : '4px 10px',
        borderRadius: 'var(--md-sys-shape-corner-small)',
        backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`,
        border: `1px solid color-mix(in srgb, ${color} 38%, transparent)`,
        color: 'var(--md-sys-color-on-surface)',
        maxWidth: '100%',
        minWidth: 0,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: color,
          flexShrink: 0,
        }}
      />
      {!compact && <Icon name={icon} size={15} style={{ color }} />}
      <span
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </span>
  );
}
