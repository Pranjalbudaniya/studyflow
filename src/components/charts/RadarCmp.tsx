import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';
import { M3Tooltip } from './M3Tooltip';

interface RadarCmpProps {
  data: Array<{ subject: string; hours: number }>;
}

export function RadarCmp({ data }: RadarCmpProps) {
  const { colors } = useTheme();

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={colors.outlineVariant} />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
        />
        <PolarRadiusAxis
          tick={{ fill: colors.onSurfaceVariant, fontSize: 10 }}
          axisLine={false}
        />
        <Tooltip
          content={<M3Tooltip valueSuffix="h" nameMap={{ hours: 'This month' }} />}
        />
        <Radar
          name="This month"
          dataKey="hours"
          stroke={colors.primary}
          fill={colors.primary}
          fillOpacity={0.32}
          isAnimationActive={false}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
