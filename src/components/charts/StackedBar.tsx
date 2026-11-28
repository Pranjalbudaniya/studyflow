import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';
import { M3Tooltip } from './M3Tooltip';

export interface StackedSeries {
  key: string;
  label: string;
  color: string;
}

interface StackedBarProps {
  data: Array<Record<string, string | number>>;
  xKey: string;
  series: StackedSeries[];
  valueSuffix?: string;
}

export function StackedBar({
  data,
  xKey,
  series,
  valueSuffix = 'h',
}: StackedBarProps) {
  const { colors } = useTheme();
  const nameMap = Object.fromEntries(series.map((s) => [s.key, s.label]));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid
          vertical={false}
          stroke={colors.outlineVariant}
          strokeDasharray="3 3"
          opacity={0.7}
        />
        <XAxis
          dataKey={xKey}
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
          axisLine={{ stroke: colors.outlineVariant }}
          tickLine={false}
          minTickGap={16}
        />
        <YAxis
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: colors.surfaceContainerHighest, opacity: 0.45 }}
          content={<M3Tooltip valueSuffix={valueSuffix} nameMap={nameMap} />}
        />
        {series.map((s, idx) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            stackId="stack"
            fill={s.color}
            radius={idx === series.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
