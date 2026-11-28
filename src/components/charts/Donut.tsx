import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { M3Tooltip } from './M3Tooltip';

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

interface DonutProps {
  data: DonutSlice[];
  centerValue: string;
  centerLabel: string;
  valueSuffix?: string;
}

export function Donut({
  data,
  centerValue,
  centerLabel,
  valueSuffix = 'h',
}: DonutProps) {
  const nonZero = data.filter((d) => d.value > 0);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={nonZero}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius="58%"
            outerRadius="86%"
            paddingAngle={nonZero.length > 1 ? 2 : 0}
            stroke="none"
            isAnimationActive={false}
          >
            {nonZero.map((entry, idx) => (
              <Cell key={`${entry.name}_${idx}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<M3Tooltip valueSuffix={valueSuffix} />} />
        </PieChart>
      </ResponsiveContainer>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          textAlign: 'center',
        }}
      >
        <span className="t-title-large" style={{ fontWeight: 500 }}>
          {centerValue}
        </span>
        <span className="t-label-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          {centerLabel}
        </span>
      </div>
    </div>
  );
}
