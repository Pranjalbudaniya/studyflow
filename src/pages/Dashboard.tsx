import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { WelcomeCard } from '../components/ui/WelcomeCard';
import { formatHoursDecimal } from '../lib/dates';
import { getStreakStats, getTaskStats } from '../lib/stats';
import { useStore } from '../store/useStore';

export default function Dashboard() {
  const initialized = useStore((s) => s.initialized);
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const navigate = useNavigate();

  const isBlankFirstLaunch =
    !initialized && subjects.length === 0 && sessions.length === 0 && tasks.length === 0;
  const streak = getStreakStats(sessions);
  const taskStats = getTaskStats(tasks, settings.weekStartsOn);

  return (
    <div className="sf-stack">
      {isBlankFirstLaunch && <WelcomeCard />}

      <div className="sf-grid-4">
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Today&apos;s study
          </span>
          <div className="t-headline-medium" style={{ marginTop: 6 }}>
            {sessions.length === 0 ? '—' : formatHoursDecimal(streak.todayMinutes)}
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Current streak
          </span>
          <div className="t-headline-medium" style={{ marginTop: 6 }}>
            {streak.currentStreak}d
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Tasks done this week
          </span>
          <div className="t-headline-medium" style={{ marginTop: 6 }}>
            {taskStats.total === 0 ? '—' : `${taskStats.doneThisWeek}/${taskStats.total}`}
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Subjects
          </span>
          <div className="t-headline-medium" style={{ marginTop: 6 }}>
            {subjects.length}
          </div>
        </Card>
      </div>

      <Card>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <span className="t-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Dashboard charts, today&apos;s timetable, and weekly rings will be completed in Phase 6.
          </span>
          <Button variant="tonal" icon="book_2" onClick={() => navigate('/subjects')}>
            Manage subjects
          </Button>
        </div>
      </Card>
    </div>
  );
}
