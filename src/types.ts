export type ID = string;

export interface Topic {
  id: ID;
  title: string;
  done: boolean;
  doneAt?: string;
}

export interface Subject {
  id: ID;
  name: string;
  color: string;
  icon: string;
  weeklyGoalMin: number;
  topics: Topic[];
}

export interface StudySession {
  id: ID;
  subjectId: ID;
  start: string; // ISO string
  durationMin: number;
  mode: 'pomodoro' | 'stopwatch' | 'manual';
  focusRating?: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

export interface Subtask {
  id: ID;
  title: string;
  done: boolean;
}

export interface Task {
  id: ID;
  title: string;
  notes?: string;
  subjectId?: ID;
  priority: 'low' | 'medium' | 'high';
  due?: string; // YYYY-MM-DD (local time)
  status: 'todo' | 'doing' | 'done';
  subtasks: Subtask[];
  createdAt: string;
  completedAt?: string;
}

export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Monday

export interface TimetableBlock {
  id: ID;
  title: string;
  subjectId?: ID;
  day: DayIndex;
  startMin: number;
  endMin: number;
  kind: 'class' | 'study' | 'break' | 'other';
  location?: string;
}

export interface Exam {
  id: ID;
  title: string;
  subjectId?: ID;
  date: string; // YYYY-MM-DD (local time)
  time?: string; // HH:MM
}

export interface PomodoroSettings {
  focus: number;
  short: number;
  long: number;
  cyclesBeforeLong: number;
}

export interface Settings {
  seedColor: string;
  themeMode: 'light' | 'dark' | 'system';
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  dailyGoalMin: number;
  pomodoro: PomodoroSettings;
}

export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'openrouter' | 'custom';

export interface AISettings {
  provider: AIProvider;
  model: string;
  baseUrl?: string;
  apiKey: string;
}

export interface TimerState {
  status: 'idle' | 'running' | 'paused';
  kind: 'focus' | 'short' | 'long' | 'stopwatch';
  subjectId?: ID;
  startedAt?: number;
  accumulatedMs: number;
  targetMs?: number;
  cycle: number;
  note?: string;
}

export interface StudyFlowData {
  version: number;
  initialized: boolean;
  subjects: Subject[];
  sessions: StudySession[];
  tasks: Task[];
  blocks: TimetableBlock[];
  exams: Exam[];
  settings: Settings;
  timer: TimerState;
}
