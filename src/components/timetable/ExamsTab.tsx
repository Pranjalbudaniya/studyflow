import { formatShortDate, getDaysDifference, todayKey } from '../../lib/dates';
import type { Exam, Subject } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Icon } from '../ui/Icon';
import { SubjectChip } from '../ui/SubjectChip';

interface ExamsTabProps {
  exams: Exam[];
  subMap: Map<string, Subject>;
  onAdd: () => void;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

export function ExamsTab({
  exams,
  subMap,
  onAdd,
  onEdit,
  onDelete,
}: ExamsTabProps) {
  const today = todayKey();
  const sortedExams = [...exams].sort((a, b) => a.date.localeCompare(b.date));
  const nearestExamId = sortedExams.find((e) => e.date >= today)?.id ?? null;

  return (
    <Card>
      {sortedExams.length === 0 ? (
        <EmptyState
          icon="event"
          title="No exams added"
          description="Keep track of midterms, quizzes, and finals with live countdowns."
          action={
            <Button icon="add" onClick={onAdd}>
              Add exam
            </Button>
          }
        />
      ) : (
        <div className="sf-stack" style={{ gap: 10 }}>
          {sortedExams.map((exam) => {
            const daysLeft = getDaysDifference(exam.date, today);
            const isNearest = exam.id === nearestExamId;
            const sub = exam.subjectId ? subMap.get(exam.subjectId) : undefined;
            const countdownText =
              daysLeft < 0 ? `${Math.abs(daysLeft)}d ago` : daysLeft === 0 ? 'Today!' : `In ${daysLeft}d`;

            return (
              <div
                key={exam.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--md-sys-shape-corner-medium)',
                  backgroundColor: isNearest
                    ? 'var(--md-sys-color-primary-container)'
                    : 'var(--md-sys-color-surface)',
                  color: isNearest
                    ? 'var(--md-sys-color-on-primary-container)'
                    : 'var(--md-sys-color-on-surface)',
                  border: isNearest
                    ? '1px solid var(--md-sys-color-primary)'
                    : '1px solid var(--md-sys-color-outline-variant)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div className="sf-stack" style={{ gap: 4, minWidth: 0, flex: 1 }}>
                  <div className="sf-row" style={{ gap: 8 }}>
                    <span className="t-title-medium">{exam.title}</span>
                    {isNearest && (
                      <span
                        className="t-label-small"
                        style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--md-sys-shape-corner-full)',
                          backgroundColor: 'var(--md-sys-color-primary)',
                          color: 'var(--md-sys-color-on-primary)',
                        }}
                      >
                        Next up
                      </span>
                    )}
                  </div>
                  <div className="sf-row" style={{ gap: 8 }}>
                    {exam.subjectId && <SubjectChip subject={sub} compact />}
                    <span className="t-body-small">
                      {formatShortDate(exam.date)}
                      {exam.time ? ` at ${exam.time}` : ''}
                    </span>
                  </div>
                </div>

                <div className="sf-row" style={{ gap: 6 }}>
                  <span
                    className="t-label-large"
                    style={{
                      padding: '4px 12px',
                      borderRadius: 'var(--md-sys-shape-corner-full)',
                      backgroundColor: isNearest
                        ? 'var(--md-sys-color-surface)'
                        : 'var(--md-sys-color-surface-container-highest)',
                      color: 'var(--md-sys-color-on-surface)',
                    }}
                  >
                    {countdownText}
                  </span>
                  <button
                    type="button"
                    className="sf-icon-btn"
                    onClick={() => onEdit(exam)}
                    aria-label={`Edit ${exam.title}`}
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button
                    type="button"
                    className="sf-icon-btn"
                    style={{ color: 'var(--md-sys-color-error)' }}
                    onClick={() => onDelete(exam)}
                    aria-label={`Delete ${exam.title}`}
                  >
                    <Icon name="delete" size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
