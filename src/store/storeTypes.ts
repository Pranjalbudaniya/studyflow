import type { StudyFlowExport } from '../lib/schemas';
import type {
  Exam,
  ID,
  Settings,
  StudySession,
  Subject,
  Task,
  TimerState,
  TimetableBlock,
} from '../types';
import { DEFAULT_SETTINGS } from './seed';
import { createIdleTimer } from './timer';

export interface StudyFlowStore {
  version: number;
  initialized: boolean;
  subjects: Subject[];
  sessions: StudySession[];
  tasks: Task[];
  blocks: TimetableBlock[];
  exams: Exam[];
  settings: Settings;
  timer: TimerState;

  startFresh: () => void;
  loadDemoData: () => void;
  loadStressData: () => void;
  resetAllData: () => void;
  replaceImportedData: (data: StudyFlowExport) => void;
  mergeImportedData: (data: StudyFlowExport) => void;

  addSubject: (input: Omit<Subject, 'id'>) => ID;
  updateSubject: (id: ID, patch: Partial<Omit<Subject, 'id'>>) => void;
  deleteSubject: (id: ID) => void;

  addSession: (input: Omit<StudySession, 'id'>) => ID;
  restoreSession: (session: StudySession) => void;
  updateSession: (id: ID, patch: Partial<Omit<StudySession, 'id'>>) => void;
  deleteSession: (id: ID) => void;

  addTask: (input: Omit<Task, 'id' | 'createdAt'>) => ID;
  restoreTask: (task: Task) => void;
  updateTask: (id: ID, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: ID) => void;

  addBlock: (input: Omit<TimetableBlock, 'id'>) => ID;
  addBlocks: (inputs: Array<Omit<TimetableBlock, 'id'>>) => void;
  updateBlock: (id: ID, patch: Partial<Omit<TimetableBlock, 'id'>>) => void;
  deleteBlock: (id: ID) => void;
  addExam: (input: Omit<Exam, 'id'>) => ID;
  updateExam: (id: ID, patch: Partial<Omit<Exam, 'id'>>) => void;
  deleteExam: (id: ID) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  setTimer: (updater: TimerState | ((prev: TimerState) => TimerState)) => void;
  resetTimer: (kind?: TimerState['kind'], subjectId?: ID) => void;
}

export const createInitialState = () => ({
  version: 1,
  initialized: false,
  subjects: [] as Subject[],
  sessions: [] as StudySession[],
  tasks: [] as Task[],
  blocks: [] as TimetableBlock[],
  exams: [] as Exam[],
  settings: DEFAULT_SETTINGS,
  timer: createIdleTimer(DEFAULT_SETTINGS.pomodoro),
});

export function mergeById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const map = new Map(existing.map((item) => [item.id, item]));
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}
