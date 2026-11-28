import { getRelativeDateKey } from '../lib/dates';
import { createId } from '../lib/id';
import type { Task } from '../types';

export function buildDemoTasks(
  subjectIds: [string, string, string, string, string],
  makeIso: (daysAgo: number, hour: number, minute: number) => string,
): Task[] {
  const [sAlgo, sMath, sChem, sOs, sWrite] = subjectIds;

  return [
    {
      id: createId('tsk'),
      title: 'Implement Dijkstra & Bellman-Ford lab',
      notes: 'Compare runtime on sparse vs dense graphs with benchmarks.',
      subjectId: sAlgo,
      priority: 'high',
      due: getRelativeDateKey(-1),
      status: 'doing',
      subtasks: [
        { id: createId('subt'), title: 'Write min-heap priority queue', done: true },
        { id: createId('subt'), title: 'Handle negative cycle detection', done: false },
        { id: createId('subt'), title: 'Plot benchmark table', done: false },
      ],
      createdAt: makeIso(5, 10, 0),
    },
    {
      id: createId('tsk'),
      title: 'Solve Linear Algebra Chapter 5 problem set',
      notes: 'Focus on Gram-Schmidt orthonormalization proofs.',
      subjectId: sMath,
      priority: 'high',
      due: getRelativeDateKey(0),
      status: 'todo',
      subtasks: [
        { id: createId('subt'), title: 'Problems 1–6 (projections)', done: true },
        { id: createId('subt'), title: 'Problems 7–12 (QR factorization)', done: false },
      ],
      createdAt: makeIso(4, 14, 0),
    },
    {
      id: createId('tsk'),
      title: 'Memorize E1 vs E2 stereochemistry flashcards',
      subjectId: sChem,
      priority: 'medium',
      due: getRelativeDateKey(1),
      status: 'todo',
      subtasks: [],
      createdAt: makeIso(3, 9, 30),
    },
    {
      id: createId('tsk'),
      title: 'Debug page-replacement simulator in C',
      notes: 'Check LRU vs Clock algorithm hit ratio edge cases.',
      subjectId: sOs,
      priority: 'high',
      due: getRelativeDateKey(2),
      status: 'doing',
      subtasks: [
        { id: createId('subt'), title: 'Parse trace file stream', done: true },
        { id: createId('subt'), title: 'Fix dirty-bit eviction counter', done: false },
      ],
      createdAt: makeIso(6, 11, 20),
    },
    {
      id: createId('tsk'),
      title: 'Outline methodology section for lab report',
      subjectId: sWrite,
      priority: 'low',
      due: getRelativeDateKey(4),
      status: 'todo',
      subtasks: [],
      createdAt: makeIso(2, 16, 0),
    },
    {
      id: createId('tsk'),
      title: 'Review Dynamic Programming memoization notes',
      subjectId: sAlgo,
      priority: 'medium',
      due: getRelativeDateKey(3),
      status: 'todo',
      subtasks: [
        { id: createId('subt'), title: 'Knapsack & coin change', done: false },
        { id: createId('subt'), title: 'Longest increasing subsequence', done: false },
      ],
      createdAt: makeIso(2, 18, 0),
    },
    {
      id: createId('tsk'),
      title: 'Submit Chemistry pre-lab safety checklist',
      subjectId: sChem,
      priority: 'high',
      due: getRelativeDateKey(-2),
      status: 'todo',
      subtasks: [],
      createdAt: makeIso(5, 8, 0),
    },
    {
      id: createId('tsk'),
      title: 'Watch Eigenvalues geometric intuition lecture',
      subjectId: sMath,
      priority: 'low',
      due: getRelativeDateKey(6),
      status: 'doing',
      subtasks: [],
      createdAt: makeIso(1, 13, 0),
    },
    {
      id: createId('tsk'),
      title: 'Summarize deadlock prevention strategies',
      subjectId: sOs,
      priority: 'medium',
      due: getRelativeDateKey(5),
      status: 'todo',
      subtasks: [],
      createdAt: makeIso(1, 19, 0),
    },
    {
      id: createId('tsk'),
      title: 'Proofread Technical Writing citations (IEEE)',
      subjectId: sWrite,
      priority: 'medium',
      due: getRelativeDateKey(0),
      status: 'doing',
      subtasks: [],
      createdAt: makeIso(3, 15, 0),
    },
    ...Array.from({ length: 10 }, (_, idx): Task => {
      const doneAgo = (idx % 12) + 1;
      const titles = [
        'Complete Union-Find practice sheet',
        'Derive matrix inverse identity proof',
        'Draw SN1 carbocation stability chart',
        'Trace semaphore producer-consumer code',
        'Draft abstract for systems paper',
        'Revise AVL tree rotations',
        'Solve determinant cofactor exercises',
        'Clean organic lab glassware log',
        'Benchmark mutex contention test',
        'Format figures for milestone 1',
      ];
      return {
        id: createId('tsk'),
        title: titles[idx],
        subjectId: subjectIds[idx % subjectIds.length],
        priority: idx % 3 === 0 ? 'high' : idx % 3 === 1 ? 'medium' : 'low',
        due: getRelativeDateKey(-doneAgo),
        status: 'done',
        subtasks: [],
        createdAt: makeIso(doneAgo + 3, 10, 0),
        completedAt: makeIso(doneAgo, 17, 15),
      };
    }),
  ];
}
