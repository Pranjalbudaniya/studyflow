import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { harmonizeSubjectColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { Subject } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Checkbox } from '../ui/Checkbox';
import { EmptyState } from '../ui/EmptyState';
import { Icon } from '../ui/Icon';

interface SyllabusRow {
  subject: Subject;
  total: number;
  done: number;
  pct: number;
}

export function SyllabusProgressCard({
  rows,
  onToggleTopic,
}: {
  rows: SyllabusRow[];
  onToggleTopic: (subjectId: string, topicId: string) => void;
}) {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <div>
            <h3 className="t-title-medium">Syllabus progress</h3>
            <p className="t-body-small" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
              Expand any subject to check off syllabus topics.
            </p>
          </div>
          <Button size="sm" variant="text" onClick={() => navigate('/subjects')}>
            Manage subjects
          </Button>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon="book_2"
            title="No subjects yet"
            description="Create subjects and syllabus topics to track your curriculum completion."
            action={
              <Button size="sm" variant="tonal" onClick={() => navigate('/subjects')}>
                Add subject
              </Button>
            }
          />
        ) : (
          <div className="sf-stack" style={{ gap: 10 }}>
            {rows.map(({ subject, total, done, pct }) => {
              const isOpen = Boolean(expanded[subject.id]);
              const accent = harmonizeSubjectColor(subject.color, colors.primary);
              return (
                <div
                  key={subject.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--md-sys-shape-corner-medium)',
                    backgroundColor: 'var(--md-sys-color-surface)',
                    border: '1px solid var(--md-sys-color-outline-variant)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [subject.id]: !isOpen }))}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      textAlign: 'left',
                    }}
                  >
                    <div className="sf-row" style={{ justifyContent: 'space-between', width: '100%' }}>
                      <div className="sf-row" style={{ gap: 8 }}>
                        <Icon name={subject.icon} size={20} style={{ color: accent }} />
                        <span className="t-title-small">{subject.name}</span>
                      </div>
                      <div className="sf-row" style={{ gap: 6 }}>
                        <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                          {total === 0 ? 'No topics' : `${done}/${total} (${pct}%)`}
                        </span>
                        <Icon name={isOpen ? 'expand_less' : 'expand_more'} size={20} />
                      </div>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: 8,
                        borderRadius: 'var(--md-sys-shape-corner-full)',
                        backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          backgroundColor: accent,
                          borderRadius: 'var(--md-sys-shape-corner-full)',
                        }}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      className="sf-stack"
                      style={{
                        gap: 6,
                        marginTop: 12,
                        paddingTop: 10,
                        borderTop: '1px solid var(--md-sys-color-outline-variant)',
                      }}
                    >
                      {subject.topics.length === 0 ? (
                        <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                          No topics added for this subject yet.
                        </span>
                      ) : (
                        subject.topics.map((topic) => (
                          <div
                            key={topic.id}
                            onClick={() => onToggleTopic(subject.id, topic.id)}
                            className="t-body-medium"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              cursor: 'pointer',
                              color: topic.done
                                ? 'var(--md-sys-color-on-surface-variant)'
                                : 'var(--md-sys-color-on-surface)',
                            }}
                          >
                            <Checkbox
                              checked={topic.done}
                              color={accent}
                              ariaLabel={`Mark ${topic.title} completed`}
                              onChange={() => onToggleTopic(subject.id, topic.id)}
                            />
                            <span style={{ textDecoration: topic.done ? 'line-through' : 'none' }}>
                              {topic.title}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
