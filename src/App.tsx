import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { ThemeProvider } from './theme/ThemeProvider';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Study = lazy(() => import('./pages/Study'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Timetable = lazy(() => import('./pages/Timetable'));
const Progress = lazy(() => import('./pages/Progress'));
const Subjects = lazy(() => import('./pages/Subjects'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoader() {
  return (
    <div className="sf-route-progress" role="status" aria-label="Loading page">
      <md-linear-progress indeterminate style={{ width: '240px', maxWidth: '100%' }} />
      <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        Loading view...
      </span>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <HashRouter>
        <AppShell>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/study" element={<Study />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/timetable" element={<Timetable />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AppShell>
      </HashRouter>
    </ThemeProvider>
  );
}

export default App;
