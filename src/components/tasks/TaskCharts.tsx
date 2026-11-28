import { useMemo } from 'react';
import { format } from 'date-fns';
import { getLastNDateKeys, parseLocalDateKey, toLocalDateKey } from '../../lib/dates';
import { safePercent } from '../../lib/stats';
import { useTheme } from '../../theme/ThemeProvider';
import type { Task } from '../../types';
import { ChartCard } from '../charts/ChartCard';
import { Donut } from '../charts/Donut';
import { StackedBar } from '../charts/StackedBar';

interface TaskChartsProps {
  tasks: Task[];
}

export function TaskCharts({ tasks }: TaskChartsProps) {
  const { colors } = useTheme();

  const completionSlices = useMemo(() => {
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const doing = tasks.filter((t) => t.status === 'doing').length;
    const done = tasks.filter((t) => t.status === 'done').length;
    return {
      donePct: safePercent(done, tasks.length),
      slices: [
        { name: 'Done', value: done, color: colors.primary },
        { name: 'Doing', value: doing, color: colors.tertiary },
        { name: 'To do', value: todo, color: colors.secondaryContainer },
      ],
    };
  }, [tasks, colors]);

  const completedLast14 = useMemo(() => {
    const keys = getLastNDateKeys(14);
    const counts = new Map<string, number>(keys.map((k) => [k, 0]));
    for (const t of tasks) {
      if (t.status === 'done' && t.completedAt) {
        const ck = toLocalDateKey(t.completedAt);
        if (counts.has(ck)) {
          counts.set(ck, (counts.get(ck) ?? 0) + 1);
        }
      }
    }
    return keys.map((k) => ({
      label: format(parseLocalDateKey(k), 'MMM d'),
      completed: counts.get(k) ?? 0,
    }));
  }, [tasks]);

  const hasCompleted14 = completedLast14.some((r) => r.completed > 0);

  const byPriority = useMemo(() => {
    const levels: Array<Task['priority']> = ['high', 'medium', 'low'];
    return levels.map((p) => {
      const subset = tasks.filter((t) => t.priority === p);
      return {
        label: p.charAt(0).toUpperCase() + p.slice(1),
        open: subset.filter((t) => t.status !== 'done').length,
        done: subset.filter((t) => t.status === 'done').length,
      };
    });
  }, [tasks]);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16,
      }}
    >
      <ChartCard
        title="Completion breakdown"
        isEmpty={tasks.length === 0}
        emptyIcon="donut_large"
        emptyDescription="Create a task to track completion rate."
        height={200}
      >
        <Donut
          data={completionSlices.slices}
          centerValue={`${completionSlices.donePct}%`}
          centerLabel="done"
          valueSuffix=" tasks"
        />
      </ChartCard>

      <ChartCard
        title="Completed per day (14D)"
        isEmpty={!hasCompleted14}
        emptyDescription="Complete tasks to see daily throughput."
        height={200}
      >
        <StackedBar
          data={completedLast14}
          xKey="label"
          series={[{ key: 'completed', label: 'Completed', color: colors.primary }]}
          valueSuffix=" tasks"
        />
      </ChartCard>

      <ChartCard
        title="Tasks by priority"
        isEmpty={tasks.length === 0}
        emptyDescription="Add tasks to view priority distribution."
        height={200}
      >
        <StackedBar
          data={byPriority}
          xKey="label"
          series={[
            { key: 'open', label: 'Open', color: colors.tertiary },
            { key: 'done', label: 'Done', color: colors.primary },
          ]}
          valueSuffix=" tasks"
        />
      </ChartCard>
    </div>
  );
}
