import {
  DAY_FULL_NAMES_MON0,
  DAY_NAMES_MON0,
  minutesToHHMM,
} from '../../lib/dates';
import { harmonizeSubjectColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { DayIndex, Subject, TimetableBlock } from '../../types';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { SubjectChip } from '../ui/SubjectChip';

interface MobileAgendaProps {
  orderedDays: DayIndex[];
  mobileDay: DayIndex;
  blocks: TimetableBlock[];
  subMap: Map<string, Subject>;
  onSelectDay: (day: DayIndex) => void;
  onAddForDay: (day: DayIndex) => void;
  onEditBlock: (block: TimetableBlock) => void;
}

export function MobileAgenda({
  orderedDays,
  mobileDay,
  blocks,
  subMap,
  onSelectDay,
  onAddForDay,
  onEditBlock,
}: MobileAgendaProps) {
  const { colors } = useTheme();
  const dayBlocks = blocks
    .filter((b) => b.day === mobileDay)
    .sort((a, b) => a.startMin - b.startMin);

  return (
    <div className="sf-stack" style={{ gap: 12 }}>
      <div className="sf-row" style={{ gap: 6, overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: 4 }}>
        {orderedDays.map((d) => (
          <button
            key={d}
            type="button"
            className={`m3-chip ${mobileDay === d ? 'selected' : ''}`}
            onClick={() => onSelectDay(d)}
          >
            {DAY_NAMES_MON0[d]}
          </button>
        ))}
      </div>

      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <h3 className="t-title-medium">{DAY_FULL_NAMES_MON0[mobileDay]}</h3>
        <Button size="sm" variant="tonal" icon="add" onClick={() => onAddForDay(mobileDay)}>
          Add to {DAY_NAMES_MON0[mobileDay]}
        </Button>
      </div>

      {dayBlocks.length === 0 ? (
        <EmptyState
          icon="schedule"
          title={`Nothing scheduled on ${DAY_FULL_NAMES_MON0[mobileDay]}`}
          description="Add a class, study block, or break for this day."
          action={
            <Button size="sm" icon="add" onClick={() => onAddForDay(mobileDay)}>
              Add block
            </Button>
          }
        />
      ) : (
        <div className="sf-stack" style={{ gap: 8 }}>
          {dayBlocks.map((block) => {
            const sub = block.subjectId ? subMap.get(block.subjectId) : undefined;
            const accent = sub ? harmonizeSubjectColor(sub.color, colors.primary) : colors.secondary;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => onEditBlock(block)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 14px',
                  borderRadius: 'var(--md-sys-shape-corner-medium)',
                  backgroundColor: 'var(--md-sys-color-surface)',
                  border: '1px solid var(--md-sys-color-outline-variant)',
                  borderLeft: `4px solid ${accent}`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  color: 'var(--md-sys-color-on-surface)',
                }}
              >
                <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                  <span className="t-title-small">{block.title}</span>
                  <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {minutesToHHMM(block.startMin)}–{minutesToHHMM(block.endMin)}
                  </span>
                </div>
                <div className="sf-row" style={{ gap: 6 }}>
                  {block.subjectId && <SubjectChip subject={sub} compact />}
                  <span className="t-label-small" style={{ textTransform: 'capitalize', color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {block.kind}
                  </span>
                  {block.location && (
                    <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                      · {block.location}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
