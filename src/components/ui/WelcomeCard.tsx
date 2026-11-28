import { useStore } from '../../store/useStore';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';
import { useSnackbar } from './Snackbar';

export function WelcomeCard() {
  const loadDemoData = useStore((s) => s.loadDemoData);
  const startFresh = useStore((s) => s.startFresh);
  const { enqueueSnackbar } = useSnackbar();

  return (
    <Card variant="filled">
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="sf-stack" style={{ gap: 6, flex: 1, minWidth: 220 }}>
            <div className="sf-row" style={{ gap: 10 }}>
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--md-sys-shape-corner-large)',
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="auto_awesome" filled size={24} />
              </span>
              <div>
                <h2 className="t-headline-small">Welcome to StudyFlow</h2>
                <p
                  className="t-body-medium"
                  style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  Track focus sessions, manage tasks, map your weekly timetable, and visualize your progress.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="sf-row">
          <Button
            icon="dataset"
            onClick={() => {
              loadDemoData();
              enqueueSnackbar({ message: 'Loaded 8 weeks of realistic demo data' });
            }}
          >
            Load demo data
          </Button>
          <Button
            variant="tonal"
            icon="add_circle"
            onClick={() => {
              startFresh();
              enqueueSnackbar({ message: 'Started with a clean workspace' });
            }}
          >
            Start fresh
          </Button>
        </div>
      </div>
    </Card>
  );
}
