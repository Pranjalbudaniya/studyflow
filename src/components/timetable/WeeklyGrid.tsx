import { useEffect, useState } from 'react';
import {
  DAY_NAMES_MON0,
  getDayIndexMon0,
  getOrderedDayIndices,
  minutesToHHMM,
} from '../../lib/dates';
import { harmonizeSubjectColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { DayIndex, Subject, TimetableBlock } from '../../types';

const START_HOUR = 6; // 06:00 (360m)
const END_HOUR = 22; // 22:00 (1320m)
const GRID_START_MIN = START_HOUR * 60;
const GRID_END_MIN = END_HOUR * 60;
const PX_PER_HOUR = 48;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

interface WeeklyGridProps {
  blocks: TimetableBlock[];
  subjects: Subject[];
  weekStartsOn: 0 | 1;
  onSelectSlot: (day: DayIndex, startMin: number) => void;
  onSelectBlock: (block: TimetableBlock) => void;
}

export function WeeklyGrid({
  blocks,
  subjects,
  weekStartsOn,
  onSelectSlot,
  onSelectBlock,
}: WeeklyGridProps) {
  const { colors } = useTheme();
  const [nowMin, setNowMin] = useState(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const n = new Date();
      setNowMin(n.getHours() * 60 + n.getMinutes());
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  const orderedDays = getOrderedDayIndices(weekStartsOn);
  const todayDay = getDayIndexMon0(new Date());
  const subMap = new Map(subjects.map((s) => [s.id, s]));
  const totalHeight = HOURS.length * PX_PER_HOUR;

  const getBlockColor = (block: TimetableBlock) => {
    if (block.subjectId) {
      const sub = subMap.get(block.subjectId);
      return sub ? harmonizeSubjectColor(sub.color, colors.primary) : '#787579';
    }
    if (block.kind === 'break') return colors.tertiary;
    return colors.secondary;
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '56px repeat(7, minmax(110px, 1fr))',
          minWidth: 820,
        }}
      >
        {/* Header row */}
        <div />
        {orderedDays.map((day) => {
          const isToday = day === todayDay;
          return (
            <div
              key={day}
              className="t-title-small"
              style={{
                padding: '8px 6px',
                textAlign: 'center',
                borderBottom: '1px solid var(--md-sys-color-outline-variant)',
                color: isToday ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-on-surface)',
                backgroundColor: isToday
                  ? 'color-mix(in srgb, var(--md-sys-color-primary-container) 35%, transparent)'
                  : 'transparent',
                borderRadius: isToday ? '8px 8px 0 0' : 0,
              }}
            >
              {DAY_NAMES_MON0[day]}
            </div>
          );
        })}

        {/* Time axis + day columns */}
        <div style={{ position: 'relative', height: totalHeight }}>
          {HOURS.map((h) => (
            <div
              key={h}
              className="t-label-small"
              style={{
                height: PX_PER_HOUR,
                paddingRight: 8,
                textAlign: 'right',
                color: 'var(--md-sys-color-on-surface-variant)',
                transform: 'translateY(-6px)',
              }}
            >
              {String(h).padStart(2, '0')}:00
            </div>
          ))}
        </div>

        {orderedDays.map((day) => {
          const isToday = day === todayDay;
          const dayBlocks = blocks.filter((b) => b.day === day);
          const showNowLine =
            isToday && nowMin >= GRID_START_MIN && nowMin <= GRID_END_MIN;
          const nowTop = ((nowMin - GRID_START_MIN) / 60) * PX_PER_HOUR;

          return (
            <div
              key={day}
              style={{
                position: 'relative',
                height: totalHeight,
                borderLeft: '1px solid var(--md-sys-color-outline-variant)',
                backgroundColor: isToday
                  ? 'color-mix(in srgb, var(--md-sys-color-primary-container) 12%, transparent)'
                  : 'transparent',
              }}
            >
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-label={`Add block on ${DAY_NAMES_MON0[day]} at ${String(h).padStart(2, '0')}:00`}
                  onClick={() => onSelectSlot(day, h * 60)}
                  style={{
                    display: 'block',
                    width: '100%',
                    height: PX_PER_HOUR,
                    border: 'none',
                    borderBottom: '1px dashed color-mix(in srgb, var(--md-sys-color-outline-variant) 60%, transparent)',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}

              {dayBlocks.map((block) => {
                const clippedStart = Math.max(GRID_START_MIN, block.startMin);
                const clippedEnd = Math.min(GRID_END_MIN, block.endMin);
                if (clippedEnd <= clippedStart) return null;
                const top = ((clippedStart - GRID_START_MIN) / 60) * PX_PER_HOUR;
                const height = Math.max(24, ((clippedEnd - clippedStart) / 60) * PX_PER_HOUR);
                const accent = getBlockColor(block);

                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => onSelectBlock(block)}
                    title={`${block.title} (${minutesToHHMM(block.startMin)}–${minutesToHHMM(block.endMin)})`}
                    style={{
                      position: 'absolute',
                      top: top + 1,
                      left: 3,
                      right: 3,
                      height: height - 2,
                      padding: '4px 6px',
                      borderRadius: 'var(--md-sys-shape-corner-small)',
                      border: `1px solid ${accent}`,
                      borderLeft: `4px solid ${accent}`,
                      backgroundColor: `color-mix(in srgb, ${accent} 18%, var(--md-sys-color-surface))`,
                      color: 'var(--md-sys-color-on-surface)',
                      textAlign: 'left',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      zIndex: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <span
                      className="t-label-small"
                      style={{
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {block.title}
                    </span>
                    {height >= 36 && (
                      <span className="t-label-small" style={{ fontSize: 10, opacity: 0.85 }}>
                        {minutesToHHMM(block.startMin)}–{minutesToHHMM(block.endMin)}
                      </span>
                    )}
                  </button>
                );
              })}

              {showNowLine && (
                <div
                  aria-label="Current time"
                  style={{
                    position: 'absolute',
                    top: nowTop,
                    left: 0,
                    right: 0,
                    height: 2,
                    backgroundColor: 'var(--md-sys-color-error)',
                    zIndex: 4,
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      left: -4,
                      top: -3,
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: 'var(--md-sys-color-error)',
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
