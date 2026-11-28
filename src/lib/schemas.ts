import { z } from 'zod';

export const MAX_TITLE_LEN = 200;
export const MAX_NOTE_LEN = 2000;
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export const TopicSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TITLE_LEN),
  done: z.boolean(),
  doneAt: z.string().optional(),
});

export const SubjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(MAX_TITLE_LEN),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  icon: z.string().min(1).max(60),
  weeklyGoalMin: z.number().min(0).max(10080),
  topics: z.array(TopicSchema),
});

export const StudySessionSchema = z.object({
  id: z.string().min(1),
  subjectId: z.string().min(1),
  start: z.string().min(1),
  durationMin: z.number().min(1).max(720),
  mode: z.enum(['pomodoro', 'stopwatch', 'manual']),
  focusRating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  note: z.string().max(MAX_NOTE_LEN).optional(),
});

export const SubtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TITLE_LEN),
  done: z.boolean(),
});

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TITLE_LEN),
  notes: z.string().max(MAX_NOTE_LEN).optional(),
  subjectId: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(['todo', 'doing', 'done']),
  subtasks: z.array(SubtaskSchema),
  createdAt: z.string().min(1),
  completedAt: z.string().optional(),
});

export const DayIndexSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

export const TimetableBlockSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TITLE_LEN),
  subjectId: z.string().optional(),
  day: DayIndexSchema,
  startMin: z.number().min(0).max(1435),
  endMin: z.number().min(5).max(1440),
  kind: z.enum(['class', 'study', 'break', 'other']),
  location: z.string().max(MAX_TITLE_LEN).optional(),
});

export const ExamSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TITLE_LEN),
  subjectId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export const SettingsSchema = z.object({
  seedColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  themeMode: z.enum(['light', 'dark', 'system']),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]),
  dailyGoalMin: z.number().min(15).max(720),
  pomodoro: z.object({
    focus: z.number().min(5).max(120),
    short: z.number().min(1).max(60),
    long: z.number().min(5).max(90),
    cyclesBeforeLong: z.number().min(1).max(10),
  }),
});

export const StudyFlowExportSchema = z.object({
  version: z.number().int().min(1).default(1),
  subjects: z.array(SubjectSchema),
  sessions: z.array(StudySessionSchema),
  tasks: z.array(TaskSchema),
  blocks: z.array(TimetableBlockSchema),
  exams: z.array(ExamSchema),
  settings: SettingsSchema,
});

export type StudyFlowExport = z.infer<typeof StudyFlowExportSchema>;
