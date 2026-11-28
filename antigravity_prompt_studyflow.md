# PROMPT: Build "StudyFlow" — a Student Productivity Web App (Material 3)

## 0. Mission

You are a senior full-stack engineer and UI designer working on a **2-hour hackathon deadline**. Build **StudyFlow**, a polished, demo-ready web app where students track study time, manage to-dos, plan a weekly timetable, and see **graphs for all of their progress**. The design language is **Google Material Design 3 (Material You)** with dynamic color.

**Do not ask me questions.** Where something is ambiguous, pick the simplest sensible option, record it in `README.md` under "Assumptions", and keep building. Working and beautiful beats complete and broken.

---

## 1. Hard Constraints

- **Frontend only. No backend, no auth, no database.** All data persists in `localStorage`. The only network calls are optional AI requests sent directly from the browser to the provider using the user's own API key (section 5.8).
- Must run with `npm install && npm run dev`, and `npm run build` must finish with **zero TypeScript errors**.
- Must be **responsive** (390px phone → 1440px desktop) and support **light + dark mode**.
- Must ship with a **"Load demo data" button** that fills ~8 weeks of realistic data, so every chart looks great immediately during the demo.
- **The app must be fully usable with no AI key.** AI is an optional layer and every AI feature degrades gracefully when no key is set.
- **Every page, list and chart must handle empty, loading, error and extreme-data states** (section 6). No `NaN`, `Infinity`, `undefined` or blank charts visible anywhere.
- No libraries beyond the list in section 2. No extra scope.
- Keep files under ~300 lines. TypeScript `strict: true`. No `any`.

---

## 2. Tech Stack (fixed — do not debate)

| Concern | Choice |
|---|---|
| Build / framework | Vite + React 18 + TypeScript |
| Routing | `react-router-dom` with **HashRouter** (so it deploys anywhere) |
| State | `zustand` with `persist` middleware (localStorage) |
| Charts | `recharts` |
| Dates | `date-fns` |
| Validation | `zod` (validate imported JSON and AI responses) |
| AI (BYOK) | Plain `fetch` to provider REST APIs — no SDKs |
| M3 components | `@material/web` (official Material 3 web components) |
| M3 dynamic color | `@material/material-color-utilities` |
| Icons | Material Symbols Rounded (Google Fonts) |
| Font | Roboto (Google Fonts) |
| Styling | Plain CSS with custom properties (`--md-sys-color-*`). **No Tailwind, no MUI.** |

**Fallback rule:** if any `@material/web` component causes problems for more than ~5 minutes (React typing, events, styling), hand-build that component in plain React using the same M3 tokens. Do not get stuck.

---

## 3. Design System — Material 3 (follow strictly)

**Color**
- Generate the full M3 scheme from a **seed color** using `themeFromSourceColor`. Apply every role as CSS variables on `:root` (`--md-sys-color-primary`, `on-primary`, `primary-container`, `on-primary-container`, `secondary…`, `tertiary…`, `error…`, `surface`, `surface-container-lowest/low/container/high/highest`, `on-surface`, `on-surface-variant`, `outline`, `outline-variant`, `inverse-surface`, etc.).
- Default seed: `#6750A4`. Settings page has a **seed color picker** (8 preset swatches + custom) that re-themes the whole app live.
- Theme mode: **Light / Dark / System**, toggled via `data-theme` on `<html>`.
- Subject colors must be passed through `Blend.harmonize` with the primary color so charts feel cohesive.
- Use **tonal surfaces** (not drop shadows) for hierarchy: page background = `surface`, cards = `surface-container-low` or `surface-container`, selected/active = `secondary-container`.

**Typography** — define the full M3 type scale as CSS variables/classes (Display L/M/S, Headline L/M/S, Title L/M/S, Body L/M/S, Label L/M/S). Key sizes: headline-large 32/40, headline-medium 28/36, title-large 22/28, title-medium 16/24 (w500), body-large 16/24, body-medium 14/20, label-large 14/20 (w500).

**Shape** — M3 corner scale: 4 / 8 / 12 / 16 / 28 px / full. Cards 16–20px, dialogs 28px, buttons & chips full/8px, FAB 16px, text fields 4px (outlined variant).

**Components to use** — Top app bar (small + large-collapsing on mobile), **Navigation rail** (≥600px) and **Navigation bar** (<600px), FAB + extended FAB, filled/tonal/outlined/text buttons, icon buttons, filled & outlined cards, assist/filter/input chips, segmented buttons, outlined text fields, selects, switches, checkboxes, sliders, **dialogs** (add/edit forms; full-screen dialogs on mobile), snackbars (with Undo), tabs, linear + circular progress, menus, tooltips.

**States & motion** — visible state layers (hover 8%, focus 10%, pressed 10%), focus-visible rings, ripple where available. Emphasized easing `cubic-bezier(0.2, 0, 0, 1)`, 200–400ms; page transition = fade-through; list items animate in. Honor `prefers-reduced-motion`.

**Charts in M3** — transparent background, no heavy grid (use `outline-variant` hairlines), rounded bar tops, tooltips styled as `inverse-surface` cards, series colors from `primary / secondary / tertiary` or harmonized subject colors. Every chart sits in a card with a title-medium heading and an optional segmented-button range switch (7D / 30D / 12W).

**Quality bar** — consistent 8px spacing grid, generous whitespace, real empty states (illustration-style icon + one line + action button), skeleton-free (instant, local data), accessible contrast (WCAG AA), proper `aria-label`s.

---

## 4. App Shell & Navigation

- Layout: Navigation rail (left, ≥600px) / bottom Navigation bar (<600px). Top app bar shows page title, the **active timer chip** (if a study timer is running), and a theme toggle.
- Routes: `/` Dashboard · `/study` Study Tracker · `/tasks` To-Do · `/timetable` Timetable · `/progress` Progress & Analytics · `/subjects` Subjects · `/settings` Settings.
- Bottom bar shows 5 items on mobile (Dashboard, Study, Tasks, Timetable, Progress); Subjects and Settings go in an overflow menu.
- First launch: friendly welcome card with two buttons — **"Load demo data"** and **"Start fresh"**.

---

## 5. Pages & Features

### 5.1 Dashboard (`/`)
- Greeting by time of day + today's date.
- **Stat cards** (4): Study time today (vs daily goal, with circular progress), Current streak 🔥 (days), Tasks done this week (x/y), Next exam countdown (days).
- **Chart: Last 7 days study hours** (stacked bar by subject).
- **Today's timetable**: vertical list of today's blocks with the current block highlighted.
- **Due soon**: next 5 open tasks with priority chips, checkable inline.
- **Weekly subject goals**: row of circular rings (one per subject: minutes studied this week ÷ weekly goal).
- Extended FAB "Start focus session" → opens timer on `/study`.

### 5.2 Study Tracker (`/study`)
- **Timer card** (big, centered): modes **Pomodoro** (focus/short break/long break, configurable) and **Stopwatch**. Subject selector (required), optional note. Start / Pause / Resume / Stop & Save / Discard.
- The timer is **global and survives route changes and page reloads** — store `startedAt`, `accumulatedMs`, `status` in the store and derive the display from timestamps (do **not** rely on a counting `setInterval`). A running timer is shown as a chip in the top bar.
- On completion/stop: save a session, show a snackbar, optionally ask for a 1–5 focus rating (segmented buttons).
- **Manual log** dialog: subject, date, start time, duration, note.
- **Sessions list**: grouped by day, edit/delete with Undo snackbar, filter by subject.
- **Charts** (range switch 7D / 30D / 12W):
  1. Study hours per day — stacked bar by subject
  2. Subject distribution — donut with center total
  3. Weekly trend — line/area of total hours per week (last 8 weeks)
  4. **Calendar heatmap** — GitHub-style, last 12 weeks, intensity from `primary` tonal steps (custom SVG/CSS grid)
  5. Average focus rating over time (only if ratings exist)
- Stat row: total hours, daily average, best day, longest session, current & longest streak.

### 5.3 To-Do (`/tasks`)
- **Quick-add bar** at top (type + Enter creates a task) plus FAB for the full dialog.
- Task fields: title, notes, subject, priority (Low/Medium/High), due date, status (To do / Doing / Done), **subtasks checklist**.
- **Two views via segmented button: List and Board** (3 columns: To do / Doing / Done; move cards with a menu or status buttons — **no drag-and-drop**).
- Filter chips (status, subject, priority, "Overdue", "Due today"), search field, sort (due date / priority / created).
- Overdue tasks get an error-container accent; completing a task shows a snackbar with Undo.
- Small summary card with charts: **completion donut**, **tasks completed per day (last 14 days) bar**, **by-priority bar**.

### 5.4 Timetable (`/timetable`)
- **Weekly grid** Mon–Sun (week start configurable), 06:00–22:00 rows, blocks positioned by time, colored by subject, with a live **"now" line** on today's column.
- Click an empty slot → add-block dialog prefilled with that day/time. Click a block → edit/delete. Block fields: title, subject, kind (Class / Study / Break / Other), day(s), start, end, location. Allow "repeat on multiple days" with chips.
- **Overlap warning** (inline banner in the dialog; allow saving anyway).
- **Mobile**: replace the grid with a day-selector (tabs/segmented) + vertical agenda for that day.
- **Exams tab**: list/add/edit exams (title, subject, date, time) with countdown chips; nearest exam highlighted.
- Small chart: **scheduled hours per day** (bar) and **hours by kind** (donut).

### 5.5 Progress & Analytics (`/progress`)
- Overall summary row: total hours studied, tasks completed, completion rate, streak, syllabus completion %.
- **Syllabus progress**: horizontal bar per subject = % of topics done; expandable list of topics with checkboxes.
- **Goals vs actual**: weekly goal minutes vs studied minutes per subject (grouped bar), last 4 weeks.
- **Study consistency**: heatmap (reuse component) + "days studied this month" progress.
- **Time-of-day distribution** (bar by hour bucket) — "when do I study best?".
- **Radar chart** comparing hours across subjects (this month).
- **Insights card** (rule-based, no AI): e.g. "You studied 22% more than last week", "Your best day is Tuesday", "Physics is 6h behind its weekly goal". Generate 3 insights from the data.

### 5.6 Subjects (`/subjects`)
- Cards for each subject: name, color, Material Symbol icon, weekly goal (hours), topic count + progress.
- Add/edit dialog with color swatches, icon picker (grid of ~24 symbols), weekly goal slider, and a **topics editor** (add/remove/reorder-by-buttons/toggle done).
- Deleting a subject asks for confirmation (dialog) and keeps its historical sessions as "Deleted subject".

### 5.7 Settings (`/settings`)
- Theme mode, seed color, week start day, daily study goal (slider), Pomodoro durations.
- **Export data** (download JSON), **Import data** (file picker with validation), **Reset all data** (confirm dialog), **Load demo data**.
- **AI assistant** card for the user's own API key — see 5.8.

### 5.8 AI Features (BYOK — Bring Your Own Key)

**Settings → "AI assistant" card**
- Provider select: **Google Gemini**, **OpenAI**, **Anthropic**, **OpenRouter**, **Custom (OpenAI-compatible base URL)**.
- API key field (`type=password` with show/hide toggle), **editable model name** with a sensible default per provider, **"Test key"** button (tiny request → success or the specific error), and **"Remove key"** button.
- Visible privacy note: *"Your key is stored only in this browser and sent only to the provider you selected. It is never included in exports. Only the data needed for each action is sent, never your whole dataset."*
- The key lives in its **own localStorage entry** (`studyflow-ai`), is **excluded from Export/Import**, is never logged or put in a URL, and is shown masked (`••••abcd`) after saving.

**Implementation** — `src/lib/ai.ts` exposes `generate({ system, prompt, schema?, signal })` with one small adapter per provider, using `fetch` only:
- Gemini: `generateContent` endpoint with the key in the `x-goog-api-key` header.
- OpenAI / OpenRouter / Custom: `/chat/completions` with `Authorization: Bearer`.
- Anthropic: `/v1/messages` with `x-api-key`, `anthropic-version: 2023-06-01` and `anthropic-dangerous-direct-browser-access: true` (required for browser calls).
- If a call fails because of an endpoint detail, check the provider's docs rather than guessing.
- For structured output: instruct "JSON only", strip code fences, validate with `zod`, retry once on invalid JSON, then show a friendly error.

**AI features** (each requires a key; without one show a disabled tonal button "Add API key" that links to Settings):
1. **AI Study Planner** (Timetable page, "Plan my week with AI"): input = subjects + weekly goals + upcoming exams + existing blocks + preferred study hours; output = proposed study blocks. Show a **preview dialog** with a checkbox per block and conflict flags, then "Add selected" writes to the timetable.
2. **Break down task** (button in task dialog): suggests 3–8 subtasks; user ticks which to add.
3. **Generate topics** (Subjects editor): from the subject name (+ optional pasted syllabus text) suggests a topic list; user picks which to add.
4. **Progress coach** (Progress page card): sends **aggregated stats only** (no notes) and returns a short, actionable summary. Cached per day, with a Regenerate button.

**AI states & errors** (mandatory)
- Loading = indeterminate linear progress + **Cancel** (`AbortController`), 30s timeout, one in-flight request per feature (disable the button while running).
- Friendly messages for: invalid key (401/403), wrong model name (404), rate limit/quota (429), provider down (5xx), offline, CORS/blocked request, empty or malformed output → with a **Retry** button. Never crash, never show raw stack traces or response bodies.
- AI output is always a **suggestion preview**; nothing is written to user data without confirmation.
- Cap input size (truncate long lists/notes) to keep requests small.

### 5.9 Stretch (ONLY if everything above is done and polished)
- Habit tracker (daily check-ins + streak + weekly bar chart), AI study chat, browser notifications for timer end, PWA manifest, keyboard shortcuts.

---

## 6. Edge Cases & Resilience (mandatory — treat as features)

**6.1 Empty & sparse states** — each gets an icon, one line of explanation and a primary action:
- **Dashboard** with no data: welcome card; stat cards show `—`/`0`, never `NaN`.
- **Study**: no subjects → timer disabled with an "Add a subject first" button; no sessions → each chart card shows "Log your first session".
- **Tasks**: no tasks; filters return nothing → "No matches" + **Clear filters**; everything done → celebratory state.
- **Timetable**: empty week; no exams. **Subjects**: none. **AI**: no key (see 5.8).
- **Progress** with <3 days of data → "Keep going — insights appear after 3 days of data" and hide misleading charts.
- Wrap every chart in `ChartCard`, which shows an empty state when data is empty or all zeros. A single data point must still render sensibly (a visible dot/bar, not a blank line).

**6.2 Data & logic**
- Guard all division (goal = 0, no tasks) → `0%` or `—`, never `NaN`/`Infinity`.
- Use **local-time `YYYY-MM-DD`** dates everywhere (no UTC off-by-one); use `date-fns` so DST is safe. A session crossing midnight counts toward its start day (note in README).
- Validation: block end ≤ start, minimum 5 min, no block crossing midnight (offer to split); session 1 min–12 h, no future-dated manual sessions, timer saves under 1 min are discarded with a snackbar.
- References to deleted subjects/tasks fall back to a neutral gray "Deleted subject" — no crashes.
- 10+ subjects: palette cycles, chart legends group the tail into "Other".
- Long text: titles truncate with ellipsis in lists and wrap in dialogs; limits 200 chars (titles) / 2000 (notes); emoji and RTL text must not break layout.
- Scale: 5,000 sessions must not lag — memoize selectors, lists show 50 with "Show more". Add a dev-only **"Load stress data (5,000 sessions)"** option in Settings to test this.
- Streak: 0 with no sessions; not studying *yet today* does not break the streak until the day ends.
- Duplicate subject names: allowed, with an inline warning.

**6.3 Timer**
- Only one timer at a time; starting another asks for confirmation.
- Survives reload and computer sleep (timestamp-based). If it ran unattended >12 h, ask "Save X h or discard?".
- Pomodoro ending while the user is on another page or tab: snackbar + optional browser notification + live time in `document.title`.
- Subject deleted mid-timer → ask which subject to save under.
- Multiple tabs: sync via the `storage` event so tabs never diverge.

**6.4 Storage & import**
- `localStorage` unavailable, full or corrupt (private mode, quota, bad JSON): wrap in `try/catch`, fall back to in-memory state with a banner "Changes won't be saved", and on corrupt data offer **Download raw backup** / **Reset** instead of a white screen.
- Versioned schema (`version: 1`) with a `migrate()` stub; debounced persistence.
- Import: validate with `zod`, show a summary (counts), choose **Replace** or **Merge**, reject invalid files with a specific error, 5 MB cap.

**6.5 UI resilience**
- Global + per-route **ErrorBoundary** with "Reload" / "Reset data" actions; a 404 route.
- Forms: inline validation, submit disabled until valid, Enter submits, Esc closes, confirm before discarding unsaved changes, prevent double submit.
- Destructive actions use a confirm dialog or an Undo snackbar (queue multiple snackbars).
- Routes are lazy-loaded with a progress fallback.
- Works fully offline (everything is local); only AI calls show an offline message.
- No horizontal scroll at 320px; touch targets ≥48px; dialogs go full-screen on mobile; layouts survive 200% text scaling.
- Verify AA contrast in light and dark mode for **all 8 preset seed colors**.

---

## 7. Data Model (put in `src/types.ts`)

```ts
type ID = string;
interface Topic { id: ID; title: string; done: boolean; doneAt?: string }
interface Subject { id: ID; name: string; color: string; icon: string; weeklyGoalMin: number; topics: Topic[] }
interface StudySession {
  id: ID; subjectId: ID; start: string /* ISO */; durationMin: number;
  mode: 'pomodoro' | 'stopwatch' | 'manual'; focusRating?: 1|2|3|4|5; note?: string;
}
interface Subtask { id: ID; title: string; done: boolean }
interface Task {
  id: ID; title: string; notes?: string; subjectId?: ID;
  priority: 'low' | 'medium' | 'high'; due?: string /* YYYY-MM-DD */;
  status: 'todo' | 'doing' | 'done'; subtasks: Subtask[]; createdAt: string; completedAt?: string;
}
interface TimetableBlock {
  id: ID; title: string; subjectId?: ID; day: 0|1|2|3|4|5|6 /* 0 = Monday */;
  startMin: number; endMin: number; kind: 'class'|'study'|'break'|'other'; location?: string;
}
interface Exam { id: ID; title: string; subjectId?: ID; date: string; time?: string }
interface Settings {
  seedColor: string; themeMode: 'light'|'dark'|'system'; weekStartsOn: 0|1;
  dailyGoalMin: number; pomodoro: { focus: number; short: number; long: number; cyclesBeforeLong: number };
}
interface AISettings { provider: 'gemini'|'openai'|'anthropic'|'openrouter'|'custom'; model: string; baseUrl?: string; apiKey: string } // stored separately, never exported
interface TimerState {
  status: 'idle'|'running'|'paused'; kind: 'focus'|'short'|'long'|'stopwatch';
  subjectId?: ID; startedAt?: number; accumulatedMs: number; targetMs?: number; cycle: number;
}
```

- Put all **derived statistics as pure functions** in `src/lib/stats.ts` (minutes by day / subject / week / hour, streak (consecutive days with ≥10 min, ending today or yesterday), task stats, syllabus %, insights). Components only call these selectors — no inline data crunching in JSX.
- Seed generator (`src/store/seed.ts`): 4–5 subjects with topics, ~8 weeks of sessions (weekday-heavy, realistic variance, a couple of gaps so streaks are interesting), ~20 tasks across all statuses (some overdue), a weekly timetable, 2–3 upcoming exams. **All dates relative to today.**

---

## 8. Suggested File Structure

```
src/
  main.tsx  App.tsx  types.ts
  theme/    m3.ts  tokens.css  typography.css  ThemeProvider.tsx
  store/    useStore.ts  timer.ts  seed.ts  aiStore.ts
  lib/      stats.ts  dates.ts  id.ts  ai.ts  schemas.ts  storage.ts
  components/
    shell/  AppShell.tsx  NavRail.tsx  NavBar.tsx  TopBar.tsx
    ui/     Card.tsx  StatCard.tsx  ProgressRing.tsx  Heatmap.tsx  EmptyState.tsx  FormDialog.tsx  SubjectChip.tsx  Snackbar.tsx  ErrorBoundary.tsx  AIPreviewDialog.tsx
    charts/ StackedBar.tsx  Donut.tsx  TrendLine.tsx  RadarCmp.tsx  ChartCard.tsx
  pages/    Dashboard.tsx  Study.tsx  Tasks.tsx  Timetable.tsx  Progress.tsx  Subjects.tsx  Settings.tsx  NotFound.tsx
```

---

## 9. Build Order & Time Budget (~120 min)

First, write a **short implementation plan** (max 1 page) and then execute without waiting for approval. Commit to git after each phase.

| Phase | Time | Deliverable |
|---|---|---|
| 1 | 0:00–0:12 | Scaffold, install deps, M3 theme engine (seed → CSS vars, light/dark), typography/shape tokens, App shell + routing + nav rail/bar. Dev server running. |
| 2 | 0:12–0:25 | Types, Zustand store + **safe storage layer**, `stats.ts`, `seed.ts`, demo-data button, ErrorBoundary + 404, Subjects page. |
| 3 | 0:25–0:48 | Study Tracker: global timer, manual log, sessions list, all charts + heatmap, `ChartCard` empty states. |
| 4 | 0:48–1:05 | To-Do: list + board, filters, subtasks, charts, empty/no-match states. |
| 5 | 1:05–1:22 | Timetable (grid + mobile agenda + exams) with validation. |
| 6 | 1:22–1:35 | Dashboard + Progress & Analytics + rule-based insights. |
| 7 | 1:35–1:50 | **AI/BYOK**: `ai.ts` adapters, Settings AI card + Test key, then Task breakdown → Study Planner → Generate topics → Progress coach. |
| 8 | 1:50–2:00 | Edge-case QA (section 6) with empty / 1-session / stress data, responsive + dark-mode check, `npm run build`, README. |

**If behind schedule, cut in this order:** stretch features → AI Progress coach → AI Generate topics → radar chart → time-of-day chart → Board view → import/export. **Never cut:** demo data, global timer, heatmap, dark mode, responsiveness, empty states, safe storage, BYOK settings + at least Task breakdown and Study Planner.

---

## 10. Verification (use the built-in browser)

After each phase, open the app in the browser and check at **390px** and **1280px** widths, in **light and dark** mode. Fix visual bugs immediately (overflow, clipped charts, low contrast, misaligned grid). Take a screenshot of each page at the end.

### Definition of Done
- [ ] `npm run build` passes with zero errors; no console errors at runtime
- [ ] "Load demo data" produces rich charts on every page
- [ ] Seed color change re-themes the whole app, including charts, instantly
- [ ] Timer keeps running across route changes and a page reload, and saves a session
- [ ] Add / edit / delete works for subjects, sessions, tasks, timetable blocks, and exams (with Undo where specified)
- [ ] Timetable grid on desktop, agenda on mobile; overlap warning works
- [ ] Navigation rail ↔ navigation bar switches at 600px
- [ ] Every page, list and chart has a proper empty state; no `NaN` / `Infinity` / `undefined` visible with empty data, 1 session, demo data, or 5,000 stress sessions
- [ ] Corrupt or blocked `localStorage` does not white-screen the app; ErrorBoundary and 404 work
- [ ] The whole app works with **no AI key**; with an invalid key, a friendly error appears and nothing crashes
- [ ] AI key is masked, never appears in exports, console logs or URLs; AI results are previewed before anything is saved
- [ ] Keyboard navigable, visible focus, AA contrast in both themes
- [ ] README includes: run instructions, feature list, assumptions, and deploy steps (Vercel / Netlify / GitHub Pages with `base: './'`)

---

## 11. Working Rules

1. Do not ask me questions — decide, note it in the README, move on.
2. Do not add backend, auth, tests, or libraries outside the stack.
3. Prefer small, reusable components over copy-paste; no dead code.
4. Fix errors as they appear; never leave the build broken between phases.
5. Never log, fully display, export, or put the AI key in a URL; AI output is always a preview the user confirms.
6. At the end, reply with: what was built, how to run it, any known issues, and the 3 best things to show in a hackathon demo.

**Start now.**