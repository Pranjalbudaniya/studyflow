import { useEffect, useMemo, useState } from 'react';
import { ChartCard } from '../components/charts/ChartCard';
import { Donut } from '../components/charts/Donut';
import { StackedBar } from '../components/charts/StackedBar';
import { AIPlannerButton } from '../components/timetable/AIPlannerButton';
import { BlockFormDialog } from '../components/timetable/BlockFormDialog';
import { ExamFormDialog } from '../components/timetable/ExamFormDialog';
import { WeeklyGrid } from '../components/timetable/WeeklyGrid';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { SubjectChip } from '../components/ui/SubjectChip';
import {
  DAY_FULL_NAMES_MON0,
  DAY_NAMES_MON0,
  formatShortDate,
  getDayIndexMon0,
  getDaysDifference,
  getOrderedDayIndices,
  minutesToHHMM,
  todayKey,
} from '../lib/dates';
import { useStore } from '../store/useStore';
import { harmonizeSubjectColor } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';
import type { DayIndex, Exam, TimetableBlock } from '../types';

export default function Timetable() {
  const blocks = useStore((s) => s.blocks);
  const exams = useStore((s) => s.exams);
  const subjects = useStore((s) => s.subjects);
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn);
  const addBlock = useStore((s) => s.addBlock);
  const addBlocks = useStore((s) => s.addBlocks);
  const updateBlock = useStore((s) => s.updateBlock);
  const deleteBlock = useStore((s) => s.deleteBlock);
  const addExam = useStore((s) => s.addExam);
  const updateExam = useStore((s) => s.updateExam);
  const deleteExam = useStore((s) => s.deleteExam);
  const { colors } = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const [tab, setTab] = useState<'schedule' | 'exams'>('schedule');
  const [mobileDay, setMobileDay] = useState<DayIndex>(() => getDayIndexMon0(new Date()));
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimetableBlock | null>(null);
  const [prefillDay, setPrefillDay] = useState<DayIndex>(() => getDayIndexMon0(new Date()));
  const [prefillStartMin, setPrefillStartMin] = useState(540);

  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const subMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const orderedDays = getOrderedDayIndices(weekStartsOn);
  const today = todayKey();

  const mobileDayBlocks = useMemo(
    () =>
      blocks
        .filter((b) => b.day === mobileDay)
        .sort((a, b) => a.startMin - b.startMin),
    [blocks, mobileDay],
  );

  const sortedExams = useMemo(
    () => [...exams].sort((a, b) => a.date.localeCompare(b.date)),
    [exams],
  );
  const nearestExamId = useMemo(() => {
    const upcoming = sortedExams.find((e) => e.date >= today);
    return upcoming?.id ?? null;
  }, [sortedExams, today]);

  const dailyHoursData = useMemo(
    () =>
      orderedDays.map((day) => {
        const mins = blocks
          .filter((b) => b.day === day)
          .reduce((sum, b) => sum + Math.max(0, b.endMin - b.startMin), 0);
        return {
          label: DAY_NAMES_MON0[day],
          hours: Number((mins / 60).toFixed(1)),
        };
      }),
    [blocks, orderedDays],
  );

  const kindSlices = useMemo(() => {
    const sums: Record<TimetableBlock['kind'], number> = {
      class: 0,
      study: 0,
      break: 0,
      other: 0,
    };
    for (const b of blocks) {
      sums[b.kind] += Math.max(0, b.endMin - b.startMin);
    }
    const totalHours = (sums.class + sums.study + sums.break + sums.other) / 60;
    return {
      totalHours,
      slices: [
        { name: 'Class', value: Number((sums.class / 60).toFixed(1)), color: colors.primary },
        { name: 'Study', value: Number((sums.study / 60).toFixed(1)), color: colors.tertiary },
        { name: 'Break', value: Number((sums.break / 60).toFixed(1)), color: colors.secondary },
        { name: 'Other', value: Number((sums.other / 60).toFixed(1)), color: colors.outline },
      ],
    };
  }, [blocks, colors]);

  const openNewBlock = (day: DayIndex, startMin = 540) => {
    setEditingBlock(null);
    setPrefillDay(day);
    setPrefillStartMin(startMin);
    setBlockDialogOpen(true);
  };

  return (
    <div className="sf-stack">
      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <div className="m3-segmented" role="tablist" aria-label="Timetable views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'schedule'}
            className={`m3-segmented-btn ${tab === 'schedule' ? 'selected' : ''}`}
            onClick={() => setTab('schedule')}
          >
            <Icon name="calendar_view_week" size={18} />
            Weekly schedule
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'exams'}
            className={`m3-segmented-btn ${tab === 'exams' ? 'selected' : ''}`}
            onClick={() => setTab('exams')}
          >
            <Icon name="event" size={18} />
            Exams ({exams.length})
          </button>
        </div>

        <div className="sf-row" style={{ gap: 8 }}>
          {tab === 'schedule' ? (
            <>
              <AIPlannerButton />
              <Button icon="add" onClick={() => openNewBlock(isMobile ? mobileDay : getDayIndexMon0())}>
                Add block
              </Button>
            </>
          ) : (
            <Button
              icon="add"
              onClick={() => {
                setEditingExam(null);
                setExamDialogOpen(true);
              }}
            >
              Add exam
            </Button>
          )}
        </div>
      </div>

      {tab === 'schedule' ? (
        <>
          <Card>
            {isMobile ? (
              <div className="sf-stack" style={{ gap: 12 }}>
                <div className="sf-row" style={{ gap: 6, overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: 4 }}>
                  {orderedDays.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`m3-chip ${mobileDay === d ? 'selected' : ''}`}
                      onClick={() => setMobileDay(d)}
                    >
                      {DAY_NAMES_MON0[d]}
                    </button>
                  ))}
                </div>

                <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                  <h3 className="t-title-medium">{DAY_FULL_NAMES_MON0[mobileDay]}</h3>
                  <Button size="sm" variant="tonal" icon="add" onClick={() => openNewBlock(mobileDay)}>
                    Add to {DAY_NAMES_MON0[mobileDay]}
                  </Button>
                </div>

                {mobileDayBlocks.length === 0 ? (
                  <EmptyState
                    icon="schedule"
                    title={`Nothing scheduled on ${DAY_FULL_NAMES_MON0[mobileDay]}`}
                    description="Add a class, study block, or break for this day."
                    action={
                      <Button size="sm" icon="add" onClick={() => openNewBlock(mobileDay)}>
                        Add block
                      </Button>
                    }
                  />
                ) : (
                  <div className="sf-stack" style={{ gap: 8 }}>
                    {mobileDayBlocks.map((block) => {
                      const sub = block.subjectId ? subMap.get(block.subjectId) : undefined;
                      const accent = sub
                        ? harmonizeSubjectColor(sub.color, colors.primary)
                        : colors.secondary;
                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => {
                            setEditingBlock(block);
                            setBlockDialogOpen(true);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: 'var(--md-sys-shape-corner-medium)',
                            backgroundColor: 'var(--md-sys-color-surface)',
                            border: '1px solid var(--md-sys-color-outline-variant)',
                            borderLeft: `4px solid ${accent}`,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            color: 'var(--md-sys-color-on-surface)',
                          }}
                        >
                          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                            <span className="t-title-small">{block.title}</span>
                            <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                              {minutesToHHMM(block.startMin)}–{minutesToHHMM(block.endMin)}
                            </span>
                          </div>
                          <div className="sf-row" style={{ gap: 6 }}>
                            {block.subjectId && <SubjectChip subject={sub} compact />}
                            <span className="t-label-small" style={{ textTransform: 'capitalize', color: 'var(--md-sys-color-on-surface-variant)' }}>
                              {block.kind}
                            </span>
                            {block.location && (
                              <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                                · {block.location}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : blocks.length === 0 ? (
              <div className="sf-stack" style={{ gap: 12 }}>
                <EmptyState
                  icon="calendar_view_week"
                  title="Your week is open"
                  description="Click any hour slot on the grid below or press Add block to schedule your week."
                  action={
                    <Button icon="add" onClick={() => openNewBlock(getDayIndexMon0())}>
                      Add first block
                    </Button>
                  }
                />
                <WeeklyGrid
                  blocks={blocks}
                  subjects={subjects}
                  weekStartsOn={weekStartsOn}
                  onSelectSlot={(day, startMin) => openNewBlock(day, startMin)}
                  onSelectBlock={(b) => {
                    setEditingBlock(b);
                    setBlockDialogOpen(true);
                  }}
                />
              </div>
            ) : (
              <WeeklyGrid
                blocks={blocks}
                subjects={subjects}
                weekStartsOn={weekStartsOn}
                onSelectSlot={(day, startMin) => openNewBlock(day, startMin)}
                onSelectBlock={(b) => {
                  setEditingBlock(b);
                  setBlockDialogOpen(true);
                }}
              />
            )}
          </Card>

          <div className="sf-grid-2">
            <ChartCard
              title="Scheduled hours per day"
              isEmpty={blocks.length === 0}
              emptyDescription="Add timetable blocks to see daily scheduled hours."
              height={200}
            >
              <StackedBar
                data={dailyHoursData}
                xKey="label"
                series={[{ key: 'hours', label: 'Scheduled', color: colors.primary }]}
              />
            </ChartCard>

            <ChartCard
              title="Scheduled hours by kind"
              isEmpty={kindSlices.totalHours === 0}
              emptyIcon="donut_large"
              emptyDescription="Add timetable blocks to view class vs study balance."
              height={200}
            >
              <Donut
                data={kindSlices.slices}
                centerValue={`${kindSlices.totalHours.toFixed(1)}h`}
                centerLabel="weekly"
              />
            </ChartCard>
          </div>
        </>
      ) : (
        <Card>
          {sortedExams.length === 0 ? (
            <EmptyState
              icon="event"
              title="No exams added"
              description="Keep track of midterms, quizzes, and finals with live countdowns."
              action={
                <Button
                  icon="add"
                  onClick={() => {
                    setEditingExam(null);
                    setExamDialogOpen(true);
                  }}
                >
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
                  daysLeft < 0
                    ? `${Math.abs(daysLeft)}d ago`
                    : daysLeft === 0
                      ? 'Today!'
                      : `In ${daysLeft}d`;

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
                        onClick={() => {
                          setEditingExam(exam);
                          setExamDialogOpen(true);
                        }}
                        aria-label={`Edit ${exam.title}`}
                      >
                        <Icon name="edit" size={18} />
                      </button>
                      <button
                        type="button"
                        className="sf-icon-btn"
                        style={{ color: 'var(--md-sys-color-error)' }}
                        onClick={() => {
                          deleteExam(exam.id);
                          enqueueSnackbar({ message: `Deleted ${exam.title}` });
                        }}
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
      )}

      <BlockFormDialog
        open={blockDialogOpen}
        initial={editingBlock}
        prefillDay={prefillDay}
        prefillStartMin={prefillStartMin}
        existingBlocks={blocks}
        onClose={() => setBlockDialogOpen(false)}
        onSaveSingle={(id, data) => {
          if (id) {
            updateBlock(id, data);
            enqueueSnackbar({ message: 'Block updated' });
          } else {
            addBlock(data);
            enqueueSnackbar({ message: 'Block added' });
          }
        }}
        onSaveMultiple={(items) => {
          addBlocks(items);
          enqueueSnackbar({ message: `Added ${items.length} timetable blocks` });
        }}
        onDelete={(id) => {
          deleteBlock(id);
          enqueueSnackbar({ message: 'Block deleted' });
        }}
      />

      <ExamFormDialog
        open={examDialogOpen}
        initial={editingExam}
        onClose={() => setExamDialogOpen(false)}
        onSave={(data) => {
          if (editingExam) {
            updateExam(editingExam.id, data);
            enqueueSnackbar({ message: 'Exam updated' });
          } else {
            addExam(data);
            enqueueSnackbar({ message: 'Exam added' });
          }
        }}
      />
    </div>
  );
}
