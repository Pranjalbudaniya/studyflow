import { Card } from '../components/ui/Card';

export default function Tasks() {
  return (
    <Card>
      <h2 className="t-title-large">To-Do</h2>
      <p className="t-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        Task list, board view, subtasks, and filters coming in Phase 4.
      </p>
    </Card>
  );
}
