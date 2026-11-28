import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';
import { M3Tooltip } from './M3Tooltip';

interface TrendLineProps {
  data: Array<Record<string, string | number>>;
  xKey: string;
  yKey: string;
  seriesLabel: string;
  color?: string;
  valueSuffix?: string;
  yDomain?: [number, number];
}

export function TrendLine({
  data,
  xKey,
  yKey,
  seriesLabel,
  color,
  valueSuffix = 'h',
  yDomain,
}: TrendLineProps) {
  const { colors } = useTheme();
  const stroke = color ?? colors.primary;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad_${yKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={stroke} stopOpacity={0.32} />
            <stop offset="95%" stopColor={stroke} stopOpacity={0.02} />
          </linearGradient>
        </defs>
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
          domain={yDomain}
          tick={{ fill: colors.onSurfaceVariant, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          content={<M3Tooltip valueSuffix={valueSuffix} nameMap={{ [yKey]: seriesLabel }} />}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          name={seriesLabel}
          stroke={stroke}
          strokeWidth={2.5}
          fill={`url(#grad_${yKey})`}
          dot={{ r: 4, fill: stroke, strokeWidth: 0 }}
          activeDot={{ r: 6 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
