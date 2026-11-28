# StudyFlow

A Google Material Design 3 (Material You) student productivity web app for tracking focus sessions, managing tasks, planning a weekly timetable, and visualizing study progress — 100% client-side with optional BYOK AI assistance.

- **Repository**: [github.com/Pranjalbudaniya/studyflow](https://github.com/Pranjalbudaniya/studyflow)
- **GitHub Pages URL**: [pranjalbudaniya.github.io/studyflow](https://pranjalbudaniya.github.io/studyflow/)

## Features

- **Material Design 3 Dynamic Color (`@material/material-color-utilities`)**:
  - Live theme generation from any seed color (`#30ABF2` Sky default, 8 WCAG-AA-verified presets, plus custom hex picker).
  - Light / Dark / System theme modes (`data-theme` on `<html>`), tonal surface elevation, custom Material 3 dropdown menus, and subject colors harmonized with the primary color via `Blend.harmonize`.
  - Responsive adaptive shell: Navigation Rail (`>= 600px`) and 5-item Bottom Navigation Bar + overflow menu (`< 600px`), plus Top Bar with live active timer chip and theme toggle.
- **Dashboard (`/`)**:
  - Time-of-day greeting, 4 stat cards (Today's study + progress ring, Current streak, Tasks done this week, Next exam countdown), 7-day stacked bar chart, Today's timetable with live active block highlight, inline-checkable Due Soon tasks, Weekly subject goal rings, and Extended FAB (`Start focus session`).
  - First-launch welcome card with **Load demo data** (~8 weeks of realistic study data) and **Start fresh**.
- **Study Tracker (`/study`)**:
  - Timestamp-based global Pomodoro & Stopwatch timer (`startedAt` + `accumulatedMs`) that survives route switches and page reloads, updates `document.title`, displays a top-bar chip, checks for >12h unattended timers, handles mid-timer subject deletion, and syncs across tabs via `storage` events.
  - Manual session log dialog (1–720 min, no future dates), optional 1–5 focus rating prompt, day-grouped session list (50-item pagination with Show more, subject filter chips, Undo delete snackbar).
  - 5 charts with `7D` / `30D` / `12W` range toggle: daily stacked bar, subject distribution donut, weekly trend area chart, 12-week tonal calendar heatmap, and focus rating trend.
- **To-Do Manager (`/tasks`)**:
  - Quick-add bar (`Enter`), full task dialog (notes, subject, priority, due date, status, subtasks checklist), List and 3-column Board views (status buttons, no drag-and-drop), search, filter chips (`Overdue`, `Due today`, status, priority, subject), sort, Undo snackbars, overdue error-container styling, and 3 summary charts.
- **Timetable & Exams (`/timetable`)**:
  - Desktop weekly grid (`06:00–22:00`, configurable Mon/Sun start, live current-time line, click empty slot to create, click block to edit/delete, multi-day repeat chips, inline overlap warning banner, midnight-crossing split offer).
  - Mobile day-selector + vertical agenda (`< 768px`), dedicated **Exams** tab with countdown badges and nearest-exam highlight, plus scheduled hours per day & hours by kind charts.
- **Progress & Analytics (`/progress`)**:
  - Summary KPIs, rule-based 3-point Progress Insights card, 4-week Goals vs Actual grouped bar, time-of-day distribution bar, monthly Subject Radar chart, 12-week heatmap + monthly consistency progress, expandable syllabus checklist, and `< 3` days sparse-data guard.
- **Subjects (`/subjects`)**:
  - Subject cards with harmonized colors, 24-icon picker, weekly goal slider, inline duplicate-name warning, reorderable syllabus topics editor, and safe deletion keeping historical sessions as `Deleted subject`.
- **Settings & Safe Storage (`/settings`)**:
  - Theme mode, seed color, week start day, daily goal slider, Pomodoro durations, JSON Export/Import (`zod`-validated, 5 MB cap, Replace or Merge preview), Load Demo Data, Load Stress Data (5,000 sessions), and Reset All Data.
  - Try/catch storage wrapper with debounced writes, in-memory fallback banner when storage is blocked/full, and corrupt-data recovery banner with raw backup download.
- **Optional AI / BYOK Layer**:
  - Supports **Google Gemini**, **OpenAI**, **Anthropic**, **OpenRouter**, and **Custom (OpenAI-compatible)** via plain `fetch` (`AbortController`, 30s timeout, `zod` validation with 1 retry, friendly error messages).
  - API key stored exclusively in `studyflow-ai` `localStorage`, masked (`••••abcd`) after saving, excluded from JSON exports, and never logged or placed in URLs.
  - Powers: **Break down task**, **Plan my week with AI**, **Generate topics**, and **AI Progress Coach** (aggregated stats only, daily cache).

## Tech Stack

- Vite 6 + React 18 + TypeScript (`strict: true`)
- `react-router-dom` (`HashRouter`)
- `zustand` (`persist` middleware with custom safe storage adapter)
- `recharts` · `date-fns` · `zod`
- `@material/web` · `@material/material-color-utilities`
- Plain CSS custom properties (`--md-sys-color-*`)

## Running Locally

```bash
git clone https://github.com/Pranjalbudaniya/studyflow.git
cd studyflow
npm install
npm run dev
```

Or with `pnpm`:

```bash
pnpm install
pnpm run dev
```

Build for production (`tsc -b && vite build`):

```bash
npm run build
```

Preview production build locally:

```bash
npm run preview
```

## Deploying

`vite.config.ts` sets `base: './'` and routing uses `HashRouter`, so `dist/` deploys cleanly to any static host or subpath:

- **GitHub Pages (Automated via `.github/workflows/deploy.yml`)**:
  1. Push your branch (`main` or `master`) to `https://github.com/Pranjalbudaniya/studyflow`.
  2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
  3. Every push automatically runs `npm install && npm run build` and deploys `dist/` to `https://pranjalbudaniya.github.io/studyflow/`.
- **Vercel**: Import `Pranjalbudaniya/studyflow` (preconfigured via `vercel.json` with `npm install`, `npm run build`, and `dist` output) or run `vercel --prod`.
- **Netlify**: Import `Pranjalbudaniya/studyflow` (or run `netlify deploy --prod --dir=dist`) with build command `npm run build` and publish directory `dist`.

## Assumptions

- **Default seed color**: `#30ABF2` (Sky) is used as the initial Material You dynamic color seed.
- **Midnight-crossing study sessions**: Logged study sessions that span past midnight count toward their local start day (`YYYY-MM-DD`) so daily totals remain deterministic and DST-safe via `date-fns`.
- **Timetable midnight validation**: Recurring timetable blocks must stay within a single calendar day (`startMin < endMin <= 1440`); when an end time precedes start time, the dialog offers a one-click split across midnight into two blocks.
- **Offline icons & fonts**: `index.html` links Google Fonts (`Roboto` and `Material Symbols Rounded`), and `Icon.tsx` bundles inline 24×24 SVG paths for all UI and subject icons so the entire app renders cleanly offline without ligature text fallback.
- **Package manager note**: The build environment provided Node v26 + `pnpm` (without a global `npm` binary), so `pnpm` was used during development; `package.json` uses standard dependencies and scripts compatible with both `npm install && npm run dev` and `pnpm install && pnpm run dev`.
- **Browser verification note**: The built-in `browser` subagent reported that `chrome_devtools` MCP was not attached in this environment, so automated browser verification was performed against the live Vite dev server using headless Chromium over Chrome DevTools Protocol (`320px`, `390px`, `1280px` in light/dark mode) plus direct visual inspection of captured PNG screenshots.
