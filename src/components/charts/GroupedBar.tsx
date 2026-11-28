import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';
import { M3Tooltip } from './M3Tooltip';

interface GroupedBarProps {
  data: Array<{ name: string; goalHours: number; actualHours: number }>;
}

export function GroupedBar({ data }: GroupedBarProps) {
  const { colors } = useTheme();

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
          dataKey="name"
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
          axisLine={{ stroke: colors.outlineVariant }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: colors.surfaceContainerHighest, opacity: 0.45 }}
          content={
            <M3Tooltip
              valueSuffix="h"
              nameMap={{ goalHours: '4W Goal', actualHours: '4W Actual' }}
            />
          }
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar
          dataKey="goalHours"
          name="4W Goal"
          fill={colors.secondaryContainer}
          radius={[4, 4, 0, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        />
        <Bar
          dataKey="actualHours"
          name="4W Actual"
          fill={colors.primary}
          radius={[4, 4, 0, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
