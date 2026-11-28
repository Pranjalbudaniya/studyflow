import { format, setHours, setMinutes, startOfDay, subDays } from 'date-fns';
import type { Exam, StudySession, Subject, Task, TimetableBlock } from '../types';
import { generateDemoData } from './seed';

export function generateStressData(): {
  subjects: Subject[];
  sessions: StudySession[];
  tasks: Task[];
  blocks: TimetableBlock[];
  exams: Exam[];
} {
  const base = generateDemoData();
  const extraSubjects: Subject[] = [
    ...base.subjects,
    { id: 'sub_db', name: 'Database Internals', color: '#0284C7', icon: 'storage', weeklyGoalMin: 180, topics: [] },
    { id: 'sub_ml', name: 'Machine Learning', color: '#7C3AED', icon: 'psychology', weeklyGoalMin: 240, topics: [] },
    { id: 'sub_net', name: 'Computer Networks', color: '#059669', icon: 'lan', weeklyGoalMin: 180, topics: [] },
    { id: 'sub_sec', name: 'Security Engineering', color: '#DC2626', icon: 'security', weeklyGoalMin: 150, topics: [] },
    { id: 'sub_econ', name: 'Engineering Economics', color: '#EA580C', icon: 'analytics', weeklyGoalMin: 120, topics: [] },
    { id: 'sub_bio', name: 'Bioinformatics', color: '#65A30D', icon: 'biotech', weeklyGoalMin: 120, topics: [] },
  ];

  const allSubIds = extraSubjects.map((s) => s.id);
  const sessions: StudySession[] = [];
  const modes: Array<StudySession['mode']> = ['pomodoro', 'stopwatch', 'manual'];
  const now = new Date();

  for (let i = 0; i < 5000; i += 1) {
    const dayAgo = i % 240;
    const hour = (8 + (i % 14)) % 24;
    const min = (i * 7) % 60;
    const d = setMinutes(setHours(subDays(startOfDay(now), dayAgo), hour), min);
    sessions.push({
      id: `stress_${i}`,
      subjectId: allSubIds[i % allSubIds.length],
      start: d.toISOString(),
      durationMin: 15 + (i % 75),
      mode: modes[i % 3],
      focusRating: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
      note: i % 5 === 0 ? `Stress test study log #${i} (${format(d, 'MMM d')})` : undefined,
    });
  }

  return {
    subjects: extraSubjects,
    sessions,
    tasks: base.tasks,
    blocks: base.blocks,
    exams: base.exams,
  };
}
