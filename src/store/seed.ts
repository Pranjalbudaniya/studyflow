import { setHours, setMinutes, startOfDay, subDays } from 'date-fns';
import { getRelativeDateKey } from '../lib/dates';
import { createId } from '../lib/id';
import type {
  Exam,
  Settings,
  StudySession,
  Subject,
  Task,
  TimetableBlock,
} from '../types';
import { DEFAULT_SEED_COLOR } from '../theme/m3';
import { buildDemoTasks } from './seedTasks';

export { generateStressData } from './stressSeed';

export const DEFAULT_SETTINGS: Settings = {
  seedColor: DEFAULT_SEED_COLOR,
  themeMode: 'system',
  weekStartsOn: 1,
  dailyGoalMin: 180,
  pomodoro: {
    focus: 25,
    short: 5,
    long: 15,
    cyclesBeforeLong: 4,
  },
};

function makeIso(daysAgo: number, hour: number, minute: number): string {
  const base = subDays(startOfDay(new Date()), daysAgo);
  return setMinutes(setHours(base, hour), minute).toISOString();
}

export function generateDemoData(): {
  subjects: Subject[];
  sessions: StudySession[];
  tasks: Task[];
  blocks: TimetableBlock[];
  exams: Exam[];
} {
  const sAlgo = 'sub_algo';
  const sMath = 'sub_math';
  const sChem = 'sub_chem';
  const sOs = 'sub_os';
  const sWrite = 'sub_write';

  const subjects: Subject[] = [
    {
      id: sAlgo,
      name: 'Algorithms & Data Structures',
      color: '#4F46E5',
      icon: 'code',
      weeklyGoalMin: 360,
      topics: [
        { id: createId('top'), title: 'Asymptotic Analysis & Recurrences', done: true, doneAt: makeIso(42, 14, 0) },
        { id: createId('top'), title: 'Balanced Search Trees & Heaps', done: true, doneAt: makeIso(34, 16, 0) },
        { id: createId('top'), title: 'Graph Traversal & Shortest Paths', done: true, doneAt: makeIso(21, 15, 0) },
        { id: createId('top'), title: 'Minimum Spanning Trees & Union-Find', done: true, doneAt: makeIso(12, 11, 0) },
        { id: createId('top'), title: 'Dynamic Programming Patterns', done: false },
        { id: createId('top'), title: 'Network Flow & NP-Completeness', done: false },
      ],
    },
    {
      id: sMath,
      name: 'Linear Algebra',
      color: '#0D9488',
      icon: 'functions',
      weeklyGoalMin: 300,
      topics: [
        { id: createId('top'), title: 'Vector Spaces & Basis', done: true, doneAt: makeIso(39, 10, 0) },
        { id: createId('top'), title: 'Linear Transformations & Rank', done: true, doneAt: makeIso(28, 11, 0) },
        { id: createId('top'), title: 'Eigenvalues & Diagonalization', done: true, doneAt: makeIso(15, 17, 0) },
        { id: createId('top'), title: 'Orthogonality & Gram-Schmidt', done: false },
        { id: createId('top'), title: 'Singular Value Decomposition', done: false },
      ],
    },
    {
      id: sChem,
      name: 'Organic Chemistry',
      color: '#D97706',
      icon: 'science',
      weeklyGoalMin: 240,
      topics: [
        { id: createId('top'), title: 'Stereochemistry & Chirality', done: true, doneAt: makeIso(36, 9, 0) },
        { id: createId('top'), title: 'Nucleophilic Substitution (SN1/SN2)', done: true, doneAt: makeIso(22, 13, 0) },
        { id: createId('top'), title: 'Elimination Reactions (E1/E2)', done: false },
        { id: createId('top'), title: 'Carbonyl Addition Mechanisms', done: false },
      ],
    },
    {
      id: sOs,
      name: 'Operating Systems',
      color: '#DB2777',
      icon: 'memory',
      weeklyGoalMin: 270,
      topics: [
        { id: createId('top'), title: 'Processes, Threads & Scheduling', done: true, doneAt: makeIso(31, 15, 0) },
        { id: createId('top'), title: 'Synchronization & Deadlocks', done: true, doneAt: makeIso(19, 18, 0) },
        { id: createId('top'), title: 'Virtual Memory & Paging', done: true, doneAt: makeIso(7, 14, 0) },
        { id: createId('top'), title: 'File Systems & I/O', done: false },
      ],
    },
    {
      id: sWrite,
      name: 'Technical Writing',
      color: '#16A34A',
      icon: 'edit_note',
      weeklyGoalMin: 150,
      topics: [
        { id: createId('top'), title: 'Literature Review Structuring', done: true, doneAt: makeIso(26, 16, 0) },
        { id: createId('top'), title: 'Research Methodology Draft', done: true, doneAt: makeIso(10, 17, 0) },
        { id: createId('top'), title: 'Data Presentation & Figures', done: false },
      ],
    },
  ];

  // ~8 weeks (56 days) of weekday-heavy sessions with natural gaps for streaks
  const subjectIds = [sAlgo, sMath, sChem, sOs, sWrite];
  const gapDays = new Set([6, 13, 20, 27, 34, 41, 48, 10, 24, 38]);
  const sessions: StudySession[] = [];
  const modes: Array<StudySession['mode']> = ['pomodoro', 'stopwatch', 'manual'];

  for (let dayAgo = 55; dayAgo >= 0; dayAgo -= 1) {
    if (gapDays.has(dayAgo)) continue;
    const dateObj = subDays(new Date(), dayAgo);
    const weekday = dateObj.getDay();
    const isWeekend = weekday === 0 || weekday === 6;

    // On today (dayAgo === 0), add a couple of sessions so Dashboard looks active immediately
    const count = dayAgo === 0 ? 2 : isWeekend ? (dayAgo % 2 === 0 ? 1 : 0) : 2 + (dayAgo % 2);
    for (let j = 0; j < count; j += 1) {
      const subId = subjectIds[(dayAgo + j * 2) % subjectIds.length];
      const baseHour = j === 0 ? 9 + (dayAgo % 3) : j === 1 ? 15 + (dayAgo % 4) : 20;
      const durationMin = 25 + ((dayAgo * 7 + j * 19) % 70);
      const rating = ((dayAgo + j) % 5 + 1) as 1 | 2 | 3 | 4 | 5;
      const mode = modes[(dayAgo + j) % modes.length];
      sessions.push({
        id: createId('ses'),
        subjectId: subId,
        start: makeIso(dayAgo, baseHour, (j * 20) % 60),
        durationMin,
        mode,
        focusRating: rating,
        note:
          j === 0
            ? 'Problem set & active recall notes'
            : j === 1
              ? 'Focused textbook review and practice'
              : 'Evening spaced repetition sprint',
      });
    }
  }

  const tasks: Task[] = buildDemoTasks([sAlgo, sMath, sChem, sOs, sWrite], makeIso);

  const blocks: TimetableBlock[] = [
    { id: createId('blk'), title: 'Algorithms Lecture', subjectId: sAlgo, day: 0, startMin: 540, endMin: 630, kind: 'class', location: 'Room CS-204' },
    { id: createId('blk'), title: 'Algorithms Lecture', subjectId: sAlgo, day: 2, startMin: 540, endMin: 630, kind: 'class', location: 'Room CS-204' },
    { id: createId('blk'), title: 'Algorithms Lecture', subjectId: sAlgo, day: 4, startMin: 540, endMin: 630, kind: 'class', location: 'Room CS-204' },
    { id: createId('blk'), title: 'Linear Algebra Seminar', subjectId: sMath, day: 0, startMin: 690, endMin: 780, kind: 'class', location: 'Math Hall 102' },
    { id: createId('blk'), title: 'Linear Algebra Seminar', subjectId: sMath, day: 3, startMin: 690, endMin: 780, kind: 'class', location: 'Math Hall 102' },
    { id: createId('blk'), title: 'Organic Chem Lab', subjectId: sChem, day: 1, startMin: 600, endMin: 750, kind: 'class', location: 'Sci Lab B3' },
    { id: createId('blk'), title: 'Operating Systems', subjectId: sOs, day: 1, startMin: 840, endMin: 930, kind: 'class', location: 'Eng 301' },
    { id: createId('blk'), title: 'Operating Systems', subjectId: sOs, day: 3, startMin: 840, endMin: 930, kind: 'class', location: 'Eng 301' },
    { id: createId('blk'), title: 'Technical Writing Workshop', subjectId: sWrite, day: 4, startMin: 720, endMin: 810, kind: 'class', location: 'Hum 110' },
    { id: createId('blk'), title: 'Lunch & Recharge', day: 0, startMin: 780, endMin: 840, kind: 'break' },
    { id: createId('blk'), title: 'Lunch & Recharge', day: 2, startMin: 780, endMin: 840, kind: 'break' },
    { id: createId('blk'), title: 'DP Problem Solving Block', subjectId: sAlgo, day: 1, startMin: 1020, endMin: 1110, kind: 'study', location: 'Library Quiet Zone' },
    { id: createId('blk'), title: 'OS Virtual Memory Lab', subjectId: sOs, day: 2, startMin: 960, endMin: 1080, kind: 'study', location: 'Systems Lab' },
    { id: createId('blk'), title: 'Eigenvalues Practice', subjectId: sMath, day: 4, startMin: 900, endMin: 990, kind: 'study' },
    { id: createId('blk'), title: 'Weekend Synthesis Review', subjectId: sChem, day: 5, startMin: 630, endMin: 750, kind: 'study', location: 'Home Desk' },
    { id: createId('blk'), title: 'Weekly Planning & Prep', subjectId: sWrite, day: 6, startMin: 960, endMin: 1050, kind: 'other' },
  ];

  const exams: Exam[] = [
    {
      id: createId('exm'),
      title: 'Algorithms Midterm II',
      subjectId: sAlgo,
      date: getRelativeDateKey(6),
      time: '09:30',
    },
    {
      id: createId('exm'),
      title: 'Organic Chemistry Quiz 3',
      subjectId: sChem,
      date: getRelativeDateKey(11),
      time: '14:00',
    },
    {
      id: createId('exm'),
      title: 'Linear Algebra Final',
      subjectId: sMath,
      date: getRelativeDateKey(21),
      time: '10:00',
    },
  ];

  return { subjects, sessions, tasks, blocks, exams };
}
