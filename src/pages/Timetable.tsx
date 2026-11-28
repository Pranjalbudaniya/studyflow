import { useEffect, useMemo, useState } from 'react';
import { ChartCard } from '../components/charts/ChartCard';
import { Donut } from '../components/charts/Donut';
import { StackedBar } from '../components/charts/StackedBar';
import { AIPlannerButton } from '../components/timetable/AIPlannerButton';
import { BlockFormDialog } from '../components/timetable/BlockFormDialog';
import { ExamFormDialog } from '../components/timetable/ExamFormDialog';
import { ExamsTab } from '../components/timetable/ExamsTab';
import { MobileAgenda } from '../components/timetable/MobileAgenda';
import { WeeklyGrid } from '../components/timetable/WeeklyGrid';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { DAY_NAMES_MON0, getDayIndexMon0, getOrderedDayIndices } from '../lib/dates';
import { useStore } from '../store/useStore';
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

  const dailyHoursData = useMemo(
    () =>
      orderedDays.map((day) => {
        const mins = blocks
          .filter((b) => b.day === day)
          .reduce((sum, b) => sum + Math.max(0, b.endMin - b.startMin), 0);
        return { label: DAY_NAMES_MON0[day], hours: Number((mins / 60).toFixed(1)) };
      }),
    [blocks, orderedDays],
  );

  const kindSlices = useMemo(() => {
    const sums: Record<TimetableBlock['kind'], number> = { class: 0, study: 0, break: 0, other: 0 };
    for (const b of blocks) sums[b.kind] += Math.max(0, b.endMin - b.startMin);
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
              <MobileAgenda
                orderedDays={orderedDays}
                mobileDay={mobileDay}
                blocks={blocks}
                subMap={subMap}
                onSelectDay={setMobileDay}
                onAddForDay={(day) => openNewBlock(day)}
                onEditBlock={(b) => {
                  setEditingBlock(b);
                  setBlockDialogOpen(true);
                }}
              />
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
        <ExamsTab
          exams={exams}
          subMap={subMap}
          onAdd={() => {
            setEditingExam(null);
            setExamDialogOpen(true);
          }}
          onEdit={(exam) => {
            setEditingExam(exam);
            setExamDialogOpen(true);
          }}
          onDelete={(exam) => {
            deleteExam(exam.id);
            enqueueSnackbar({ message: `Deleted ${exam.title}` });
          }}
        />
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
