import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { formatMinutes, formatShortDate, todayKey, toLocalDateKey } from '../../lib/dates';
import type { StudySession, Subject } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Icon } from '../ui/Icon';
import { SubjectChip } from '../ui/SubjectChip';

interface SessionHistoryCardProps {
  sessions: StudySession[];
  subjects: Subject[];
  onOpenManual: () => void;
  onEdit: (session: StudySession) => void;
  onDelete: (session: StudySession) => void;
}

export function SessionHistoryCard({
  sessions,
  subjects,
  onOpenManual,
  onEdit,
  onDelete,
}: SessionHistoryCardProps) {
  const [filterSubId, setFilterSubId] = useState('all');
  const [visibleLimit, setVisibleLimit] = useState(50);

  const subMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const filteredSessions = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => b.start.localeCompare(a.start));
    if (filterSubId === 'all') return sorted;
    if (filterSubId === '__deleted__') return sorted.filter((s) => !subMap.has(s.subjectId));
    return sorted.filter((s) => s.subjectId === filterSubId);
  }, [sessions, filterSubId, subMap]);

  const groupedSessions = useMemo(() => {
    const slice = filteredSessions.slice(0, visibleLimit);
    const groups: Array<{ dateKey: string; label: string; totalMin: number; items: StudySession[] }> = [];
    const today = todayKey();

    for (const ses of slice) {
      const dk = toLocalDateKey(ses.start);
      let group = groups[groups.length - 1];
      if (!group || group.dateKey !== dk) {
        group = {
          dateKey: dk,
          label: dk === today ? 'Today' : formatShortDate(dk),
          totalMin: 0,
          items: [],
        };
        groups.push(group);
      }
      group.totalMin += ses.durationMin;
      group.items.push(ses);
    }
    return groups;
  }, [filteredSessions, visibleLimit]);

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 14 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <h3 className="t-title-medium">Session history ({filteredSessions.length})</h3>
        </div>

        <div className="sf-row" style={{ gap: 8 }}>
          <button
            type="button"
            className={`m3-chip ${filterSubId === 'all' ? 'selected' : ''}`}
            onClick={() => {
              setFilterSubId('all');
              setVisibleLimit(50);
            }}
          >
            All subjects
          </button>
          {subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              className={`m3-chip ${filterSubId === sub.id ? 'selected' : ''}`}
              onClick={() => {
                setFilterSubId(sub.id);
                setVisibleLimit(50);
              }}
            >
              {sub.name}
            </button>
          ))}
        </div>

        {groupedSessions.length === 0 ? (
          <EmptyState
            icon="history"
            title="No sessions logged"
            description={
              filterSubId === 'all'
                ? 'Start the focus timer above or log a past study session manually.'
                : 'No study sessions match the selected subject filter.'
            }
            action={
              filterSubId !== 'all' ? (
                <Button variant="tonal" onClick={() => setFilterSubId('all')}>
                  Show all subjects
                </Button>
              ) : subjects.length > 0 ? (
                <Button variant="tonal" icon="add" onClick={onOpenManual}>
                  Log first session
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="sf-stack" style={{ gap: 16 }}>
            {groupedSessions.map((group) => (
              <div key={group.dateKey} className="sf-stack" style={{ gap: 8 }}>
                <div
                  className="sf-row"
                  style={{
                    justifyContent: 'space-between',
                    paddingBottom: 4,
                    borderBottom: '1px solid var(--md-sys-color-outline-variant)',
                  }}
                >
                  <span className="t-title-small">{group.label}</span>
                  <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {formatMinutes(group.totalMin)}
                  </span>
                </div>

                {group.items.map((ses) => {
                  const subject = subMap.get(ses.subjectId);
                  return (
                    <div
                      key={ses.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '10px 12px',
                        borderRadius: 'var(--md-sys-shape-corner-medium)',
                        backgroundColor: 'var(--md-sys-color-surface)',
                      }}
                    >
                      <div className="sf-stack" style={{ gap: 4, minWidth: 0, flex: 1 }}>
                        <div className="sf-row" style={{ gap: 8 }}>
                          <SubjectChip subject={subject} compact />
                          <span className="t-label-medium">{formatMinutes(ses.durationMin)}</span>
                          <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                            {format(parseISO(ses.start), 'HH:mm')} · {ses.mode}
                          </span>
                          {ses.focusRating && (
                            <span
                              className="t-label-small"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--md-sys-color-tertiary)' }}
                            >
                              <Icon name="star" size={14} />
                              {ses.focusRating}/5
                            </span>
                          )}
                        </div>
                        {ses.note && (
                          <span
                            className="t-body-small"
                            style={{
                              color: 'var(--md-sys-color-on-surface-variant)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={ses.note}
                          >
                            {ses.note}
                          </span>
                        )}
                      </div>

                      <div className="sf-row" style={{ gap: 2, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="sf-icon-btn m3-interactive"
                          onClick={() => onEdit(ses)}
                          aria-label="Edit session"
                        >
                          <Icon name="edit" size={18} />
                        </button>
                        <button
                          type="button"
                          className="sf-icon-btn m3-interactive"
                          style={{ color: 'var(--md-sys-color-error)' }}
                          onClick={() => onDelete(ses)}
                          aria-label="Delete session"
                        >
                          <Icon name="delete" size={18} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {filteredSessions.length > visibleLimit && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <Button variant="tonal" onClick={() => setVisibleLimit((prev) => prev + 50)}>
                  Show more ({filteredSessions.length - visibleLimit} remaining)
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
