import { useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { todayKey } from '../../lib/dates';
import {
  getStreakStats,
  getStudyOverviewStats,
  getSubjectWeeklyProgress,
  getSyllabusStats,
  getTaskStats,
} from '../../lib/stats';
import { useAIStore } from '../../store/aiStore';
import { useStore } from '../../store/useStore';
import { AIActionControl } from '../ai/AIActionControl';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';

const CoachSchema = z.object({
  headline: z.string().trim().min(1).max(200),
  bullets: z.array(z.string().trim().min(1).max(220)).min(2).max(4),
  nextStep: z.string().trim().min(1).max(220),
});

export function ProgressCoachCard() {
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);

  const coachCache = useAIStore((s) => s.coachCache);
  const setCoachCache = useAIStore((s) => s.setCoachCache);
  const hasKey = useAIStore((s) => s.settings.apiKey.trim().length > 0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const today = todayKey();
  const cachedToday = coachCache && coachCache.dateKey === today ? coachCache : null;

  const generateCoach = async () => {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);

    try {
      // Strictly aggregated stats only — never send task notes, session notes, or API keys
      const overview = getStudyOverviewStats(sessions);
      const streak = getStreakStats(sessions);
      const tStats = getTaskStats(tasks, settings.weekStartsOn);
      const syllabus = getSyllabusStats(subjects);
      const weeklyGoals = getSubjectWeeklyProgress(
        subjects,
        sessions,
        settings.weekStartsOn,
      ).map((g) => ({
        subject: g.subject.name,
        studiedMinThisWeek: g.studiedMin,
        weeklyGoalMin: g.goalMin,
      }));

      const res = await generate({
        system:
          'You are a concise, encouraging student study coach. Given aggregated weekly statistics only, provide a headline, 2-4 crisp observations, and one concrete next action for today.',
        prompt: JSON.stringify({
          totalStudyHours: Number((overview.totalMin / 60).toFixed(1)),
          dailyAvgMin: overview.dailyAvgMin,
          currentStreakDays: streak.currentStreak,
          longestStreakDays: streak.longestStreak,
          tasksDone: tStats.done,
          tasksTotal: tStats.total,
          tasksOverdue: tStats.overdue,
          syllabusCompletionPct: syllabus.pct,
          weeklySubjectProgress: weeklyGoals.slice(0, 10),
        }),
        schema: CoachSchema,
        signal: ctrl.signal,
      });

      setCoachCache({
        dateKey: today,
        headline: res.headline,
        bullets: res.bullets,
        nextStep: res.nextStep,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate coaching summary.');
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="sf-row" style={{ gap: 8 }}>
            <Icon name="psychology" size={22} style={{ color: 'var(--md-sys-color-primary)' }} />
            <div>
              <h3 className="t-title-medium">AI Progress Coach</h3>
              <p className="t-body-small" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
                Sends aggregated stats only (cached daily) — never private notes.
              </p>
            </div>
          </div>

          {cachedToday && hasKey ? (
            <Button
              size="sm"
              variant="tonal"
              icon="refresh"
              disabled={loading}
              onClick={generateCoach}
            >
              Regenerate
            </Button>
          ) : (
            <AIActionControl
              label="Ask coach"
              loading={loading}
              error={error}
              onRun={generateCoach}
              onCancel={() => abortRef.current?.abort()}
              onClearError={() => setError(null)}
            />
          )}
        </div>

        {cachedToday && loading && <md-linear-progress indeterminate style={{ width: '100%' }} />}

        {cachedToday && error && (
          <div
            role="alert"
            className="t-body-small"
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--md-sys-shape-corner-small)',
              backgroundColor: 'var(--md-sys-color-error-container)',
              color: 'var(--md-sys-color-on-error-container)',
            }}
          >
            {error}
          </div>
        )}

        {cachedToday && (
          <div
            className="sf-stack"
            style={{
              gap: 8,
              padding: '12px 14px',
              borderRadius: 'var(--md-sys-shape-corner-medium)',
              backgroundColor: 'var(--md-sys-color-surface)',
              border: '1px solid var(--md-sys-color-outline-variant)',
            }}
          >
            <div className="t-title-small" style={{ color: 'var(--md-sys-color-primary)' }}>
              {cachedToday.headline}
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {cachedToday.bullets.map((b, i) => (
                <li key={i} className="t-body-medium">
                  {b}
                </li>
              ))}
            </ul>
            <div className="t-body-medium" style={{ fontWeight: 500 }}>
              Next action: {cachedToday.nextStep}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
