import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createId } from '../lib/id';
import {
  flushPendingWrites,
  readSafeRaw,
  resetCorruptStorageFlag,
  safeZustandStorage,
  STUDYFLOW_STORAGE_KEY,
} from '../lib/storage';
import type { Settings } from '../types';
import { generateDemoData, generateStressData } from './seed';
import { createInitialState, mergeById, type StudyFlowStore } from './storeTypes';
import { createIdleTimer, getTargetMsForKind } from './timer';

export type { StudyFlowStore } from './storeTypes';

export const useStore = create<StudyFlowStore>()(
  persist(
    (set) => ({
      ...createInitialState(),

      startFresh: () => set({ initialized: true }),

      loadDemoData: () => {
        const demo = generateDemoData();
        set((state) => ({
          initialized: true,
          ...demo,
          timer: createIdleTimer(state.settings.pomodoro),
        }));
      },

      loadStressData: () => {
        const stress = generateStressData();
        set((state) => ({
          initialized: true,
          ...stress,
          timer: createIdleTimer(state.settings.pomodoro),
        }));
      },

      resetAllData: () => {
        resetCorruptStorageFlag();
        set(createInitialState());
        flushPendingWrites();
      },

      replaceImportedData: (data) =>
        set({
          initialized: true,
          subjects: data.subjects,
          sessions: data.sessions,
          tasks: data.tasks,
          blocks: data.blocks,
          exams: data.exams,
          settings: data.settings,
          timer: createIdleTimer(data.settings.pomodoro),
        }),

      mergeImportedData: (data) =>
        set((state) => ({
          initialized: true,
          subjects: mergeById(state.subjects, data.subjects),
          sessions: mergeById(state.sessions, data.sessions),
          tasks: mergeById(state.tasks, data.tasks),
          blocks: mergeById(state.blocks, data.blocks),
          exams: mergeById(state.exams, data.exams),
        })),

      addSubject: (input) => {
        const id = createId('sub');
        set((state) => ({ initialized: true, subjects: [...state.subjects, { ...input, id }] }));
        return id;
      },

      updateSubject: (id, patch) =>
        set((state) => ({
          subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),

      deleteSubject: (id) =>
        set((state) => ({ subjects: state.subjects.filter((s) => s.id !== id) })),

      addSession: (input) => {
        const id = createId('ses');
        set((state) => ({ initialized: true, sessions: [{ ...input, id }, ...state.sessions] }));
        return id;
      },

      restoreSession: (session) =>
        set((state) => ({
          sessions: state.sessions.some((s) => s.id === session.id)
            ? state.sessions
            : [session, ...state.sessions],
        })),

      updateSession: (id, patch) =>
        set((state) => ({
          sessions: state.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),

      deleteSession: (id) =>
        set((state) => ({ sessions: state.sessions.filter((s) => s.id !== id) })),

      addTask: (input) => {
        const id = createId('tsk');
        const createdAt = new Date().toISOString();
        set((state) => ({ initialized: true, tasks: [{ ...input, id, createdAt }, ...state.tasks] }));
        return id;
      },

      restoreTask: (task) =>
        set((state) => ({
          tasks: state.tasks.some((t) => t.id === task.id) ? state.tasks : [task, ...state.tasks],
        })),

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== id) return t;
            const nextStatus = patch.status ?? t.status;
            let completedAt = patch.completedAt ?? t.completedAt;
            if (nextStatus === 'done' && t.status !== 'done' && !completedAt) {
              completedAt = new Date().toISOString();
            } else if (nextStatus !== 'done') {
              completedAt = undefined;
            }
            return { ...t, ...patch, completedAt };
          }),
        })),

      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      addBlock: (input) => {
        const id = createId('blk');
        set((state) => ({ initialized: true, blocks: [...state.blocks, { ...input, id }] }));
        return id;
      },

      addBlocks: (inputs) =>
        set((state) => ({
          initialized: true,
          blocks: [...state.blocks, ...inputs.map((b) => ({ ...b, id: createId('blk') }))],
        })),

      updateBlock: (id, patch) =>
        set((state) => ({
          blocks: state.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),

      deleteBlock: (id) => set((state) => ({ blocks: state.blocks.filter((b) => b.id !== id) })),

      addExam: (input) => {
        const id = createId('exm');
        set((state) => ({ initialized: true, exams: [...state.exams, { ...input, id }] }));
        return id;
      },

      updateExam: (id, patch) =>
        set((state) => ({
          exams: state.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),

      deleteExam: (id) => set((state) => ({ exams: state.exams.filter((e) => e.id !== id) })),

      updateSettings: (patch) =>
        set((state) => {
          const nextSettings: Settings = {
            ...state.settings,
            ...patch,
            pomodoro: patch.pomodoro
              ? { ...state.settings.pomodoro, ...patch.pomodoro }
              : state.settings.pomodoro,
          };
          const timerUpdate =
            state.timer.status === 'idle'
              ? {
                  ...state.timer,
                  targetMs: getTargetMsForKind(state.timer.kind, nextSettings.pomodoro),
                }
              : state.timer;
          return { settings: nextSettings, timer: timerUpdate };
        }),

      setTimer: (updater) =>
        set((state) => ({
          timer: typeof updater === 'function' ? updater(state.timer) : updater,
        })),

      resetTimer: (kind, subjectId) =>
        set((state) => {
          const nextKind = kind ?? state.timer.kind;
          return {
            timer: {
              status: 'idle',
              kind: nextKind,
              subjectId: subjectId ?? state.timer.subjectId,
              accumulatedMs: 0,
              targetMs: getTargetMsForKind(nextKind, state.settings.pomodoro),
              cycle: nextKind === 'focus' ? state.timer.cycle : 1,
            },
          };
        }),
    }),
    {
      name: STUDYFLOW_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeZustandStorage),
      migrate: (persistedState: unknown, version: number) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return createInitialState();
        }
        if (version <= 1) {
          return {
            ...createInitialState(),
            ...(persistedState as Partial<StudyFlowStore>),
            version: 1,
          };
        }
        return persistedState as StudyFlowStore;
      },
    },
  ),
);

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STUDYFLOW_STORAGE_KEY) return;
    const raw = readSafeRaw(STUDYFLOW_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { state?: Partial<StudyFlowStore> };
      if (parsed && parsed.state) {
        useStore.setState((prev) => ({ ...prev, ...parsed.state }));
      }
    } catch {
      // Corrupt check handled inside readSafeRaw
    }
  });
}
