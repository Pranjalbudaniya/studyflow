import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';

export default function Dashboard() {
  return (
    <div className="sf-stack">
      <Card variant="filled">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 className="t-headline-small">Welcome to StudyFlow</h2>
            <p className="t-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)', margin: '6px 0 0' }}>
              Material 3 shell and dynamic color engine ready.
            </p>
          </div>
          <Icon name="school" filled size={36} style={{ color: 'var(--md-sys-color-primary)' }} />
        </div>
      </Card>
    </div>
  );
}
