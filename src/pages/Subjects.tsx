import { useState } from 'react';
import { SubjectFormDialog } from '../components/subjects/SubjectFormDialog';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { formatHoursDecimal } from '../lib/dates';
import { safePercent } from '../lib/stats';
import { useStore } from '../store/useStore';
import { harmonizeSubjectColor } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';
import type { Subject } from '../types';

export default function Subjects() {
  const subjects = useStore((s) => s.subjects);
  const addSubject = useStore((s) => s.addSubject);
  const updateSubject = useStore((s) => s.updateSubject);
  const deleteSubject = useStore((s) => s.deleteSubject);
  const loadDemoData = useStore((s) => s.loadDemoData);
  const { colors } = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);

  return (
    <div className="sf-stack">
      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 className="t-title-large">Your subjects</h2>
          <p
            className="t-body-medium"
            style={{ margin: '4px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            Organize weekly study goals, colors, and syllabus topics.
          </p>
        </div>
        <Button
          icon="add"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          Add subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <Card>
          <EmptyState
            icon="book_2"
            title="No subjects yet"
            description="Add your courses or load demo data to track study time, goals, and syllabus progress."
            action={
              <div className="sf-row" style={{ justifyContent: 'center' }}>
                <Button
                  icon="add"
                  onClick={() => {
                    setEditing(null);
                    setDialogOpen(true);
                  }}
                >
                  Add subject
                </Button>
                <Button
                  variant="tonal"
                  icon="dataset"
                  onClick={() => {
                    loadDemoData();
                    enqueueSnackbar({ message: 'Demo data loaded' });
                  }}
                >
                  Load demo data
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="sf-grid-2">
          {subjects.map((sub) => {
            const harmonized = harmonizeSubjectColor(sub.color, colors.primary);
            const doneCount = sub.topics.filter((t) => t.done).length;
            const topicPct = safePercent(doneCount, sub.topics.length);

            return (
              <Card key={sub.id} style={{ borderLeft: `4px solid ${harmonized}` }}>
                <div className="sf-stack" style={{ gap: 12 }}>
                  <div className="sf-row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                    <div className="sf-row" style={{ flexWrap: 'nowrap', minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 'var(--md-sys-shape-corner-medium)',
                          backgroundColor: `color-mix(in srgb, ${harmonized} 18%, transparent)`,
                          color: harmonized,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name={sub.icon} size={24} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3
                          className="t-title-medium"
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={sub.name}
                        >
                          {sub.name}
                        </h3>
                        <span
                          className="t-body-small"
                          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                        >
                          Weekly goal: {formatHoursDecimal(sub.weeklyGoalMin)} · {sub.topics.length} topic{sub.topics.length === 1 ? '' : 's'}
                        </span>
                      </div>
                    </div>

                    <div className="sf-row" style={{ gap: 2, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="sf-icon-btn m3-interactive"
                        onClick={() => {
                          setEditing(sub);
                          setDialogOpen(true);
                        }}
                        aria-label={`Edit ${sub.name}`}
                      >
                        <Icon name="edit" size={20} />
                      </button>
                      <button
                        type="button"
                        className="sf-icon-btn m3-interactive"
                        style={{ color: 'var(--md-sys-color-error)' }}
                        onClick={() => setDeleting(sub)}
                        aria-label={`Delete ${sub.name}`}
                      >
                        <Icon name="delete" size={20} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="sf-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                        Syllabus progress
                      </span>
                      <span className="t-label-medium">
                        {sub.topics.length > 0 ? `${doneCount}/${sub.topics.length} (${topicPct}%)` : 'No topics yet'}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 'var(--md-sys-shape-corner-full)',
                        backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${topicPct}%`,
                          backgroundColor: harmonized,
                          borderRadius: 'var(--md-sys-shape-corner-full)',
                          transition: 'width 250ms var(--md-sys-motion-easing-emphasized)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SubjectFormDialog
        open={dialogOpen}
        initial={editing}
        existingNames={subjects.map((s) => s.name)}
        onClose={() => setDialogOpen(false)}
        onSave={(data) => {
          if (editing) {
            updateSubject(editing.id, data);
            enqueueSnackbar({ message: `Updated ${data.name}` });
          } else {
            addSubject(data);
            enqueueSnackbar({ message: `Added ${data.name}` });
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete "${deleting?.name ?? ''}"?`}
        description="Past study sessions will stay in your history as 'Deleted subject'. This cannot be undone."
        confirmLabel="Delete subject"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteSubject(deleting.id);
          enqueueSnackbar({ message: `Deleted ${deleting.name}` });
        }}
      />
    </div>
  );
}
