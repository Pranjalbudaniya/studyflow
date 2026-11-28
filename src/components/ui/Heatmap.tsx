import { addDays, format, startOfDay, startOfWeek, subWeeks } from 'date-fns';
import { formatMinutes } from '../../lib/dates';

interface HeatmapProps {
  minutesByDay: Map<string, number>;
  weeks?: number;
  weekStartsOn?: 0 | 1;
}

function getHeatLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 90) return 2;
  if (minutes < 180) return 3;
  return 4;
}

export function Heatmap({
  minutesByDay,
  weeks = 12,
  weekStartsOn = 1,
}: HeatmapProps) {
  const today = startOfDay(new Date());
  const todayKeyStr = format(today, 'yyyy-MM-dd');
  const firstWeekStart = subWeeks(
    startOfWeek(today, { weekStartsOn }),
    weeks - 1,
  );

  const columns: Array<Array<{ key: string; label: string; minutes: number; future: boolean }>> = [];
  for (let w = 0; w < weeks; w += 1) {
    const col: Array<{ key: string; label: string; minutes: number; future: boolean }> = [];
    for (let d = 0; d < 7; d += 1) {
      const date = addDays(firstWeekStart, w * 7 + d);
      const key = format(date, 'yyyy-MM-dd');
      col.push({
        key,
        label: format(date, 'EEE, MMM d'),
        minutes: minutesByDay.get(key) ?? 0,
        future: key > todayKeyStr,
      });
    }
    columns.push(col);
  }

  return (
    <div className="sf-stack" style={{ gap: 10 }}>
      <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${weeks}, minmax(14px, 1fr))`,
            gap: 4,
            minWidth: weeks * 18,
          }}
          role="grid"
          aria-label={`Study activity over the last ${weeks} weeks`}
        >
          {columns.map((col, wIdx) => (
            <div
              key={wIdx}
              style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              {col.map((cell) => {
                const level = cell.future ? 0 : getHeatLevel(cell.minutes);
                const bg = `var(--sf-heat-${level})`;
                return (
                  <div
                    key={cell.key}
                    title={
                      cell.future
                        ? cell.label
                        : `${cell.label}: ${cell.minutes > 0 ? formatMinutes(cell.minutes) : 'No study'}`
                    }
                    aria-label={`${cell.label}: ${cell.minutes} minutes`}
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      minHeight: 14,
                      borderRadius: 4,
                      backgroundColor: bg,
                      opacity: cell.future ? 0.25 : 1,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div
        className="sf-row"
        style={{ justifyContent: 'flex-end', gap: 6, color: 'var(--md-sys-color-on-surface-variant)' }}
      >
        <span className="t-label-small">Less</span>
        {[0, 1, 2, 3, 4].map((lvl) => (
          <span
            key={lvl}
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              backgroundColor: `var(--sf-heat-${lvl})`,
              display: 'inline-block',
            }}
          />
        ))}
        <span className="t-label-small">More</span>
      </div>
    </div>
  );
}
