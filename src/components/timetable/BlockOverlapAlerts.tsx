import { DAY_NAMES_MON0, minutesToHHMM } from '../../lib/dates';
import type { TimetableBlock } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface BlockOverlapAlertsProps {
  tooShort: boolean;
  crossesMidnight: boolean;
  canSplitMidnight: boolean;
  startStr: string;
  endStr: string;
  overlappingBlocks: TimetableBlock[];
  onSplitMidnight: () => void;
}

export function BlockOverlapAlerts({
  tooShort,
  crossesMidnight,
  canSplitMidnight,
  startStr,
  endStr,
  overlappingBlocks,
  onSplitMidnight,
}: BlockOverlapAlertsProps) {
  return (
    <>
      {tooShort && (
        <span className="m3-field-error">
          Block must be at least 5 minutes long (end time after start time).
        </span>
      )}

      {crossesMidnight && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--md-sys-shape-corner-medium)',
            backgroundColor: 'var(--md-sys-color-tertiary-container)',
            color: 'var(--md-sys-color-on-tertiary-container)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span className="t-body-small">
            Blocks cannot cross midnight ({startStr}–{endStr}). Split into end-of-day and next morning?
          </span>
          {canSplitMidnight && (
            <div>
              <Button size="sm" variant="filled" onClick={onSplitMidnight}>
                Split across midnight
              </Button>
            </div>
          )}
        </div>
      )}

      {overlappingBlocks.length > 0 && (
        <div
          role="status"
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--md-sys-shape-corner-medium)',
            backgroundColor: 'var(--md-sys-color-error-container)',
            color: 'var(--md-sys-color-on-error-container)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="warning" size={18} />
          <span className="t-body-small">
            Overlaps with{' '}
            {overlappingBlocks
              .map(
                (b) =>
                  `"${b.title}" (${DAY_NAMES_MON0[b.day]} ${minutesToHHMM(b.startMin)}–${minutesToHHMM(b.endMin)})`,
              )
              .join(', ')}
            . You can still save anyway.
          </span>
        </div>
      )}
    </>
  );
}
