import { Card } from '../components/ui/Card';

export default function Timetable() {
  return (
    <Card>
      <h2 className="t-title-large">Timetable</h2>
      <p className="t-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        Weekly grid, mobile agenda, and exam tracker coming in Phase 5.
      </p>
    </Card>
  );
}
