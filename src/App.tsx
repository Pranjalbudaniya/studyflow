import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { StorageBanner } from './components/shell/StorageBanner';
import { GlobalTimerMonitor, useActiveTimerBadge } from './components/study/GlobalTimerMonitor';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { SnackbarProvider } from './components/ui/Snackbar';
import { useStore } from './store/useStore';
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

function AppContent() {
  const seedColor = useStore((s) => s.settings.seedColor);
  const themeMode = useStore((s) => s.settings.themeMode);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetAllData = useStore((s) => s.resetAllData);
  const activeTimer = useActiveTimerBadge();

  return (
    <ThemeProvider
      seedColor={seedColor}
      themeMode={themeMode}
      onSeedColorChange={(hex) => updateSettings({ seedColor: hex })}
      onThemeModeChange={(mode) => updateSettings({ themeMode: mode })}
    >
      <SnackbarProvider>
        <ErrorBoundary scope="StudyFlow" onReset={resetAllData}>
          <GlobalTimerMonitor />
          <HashRouter>
            <AppShell activeTimer={activeTimer} systemBanner={<StorageBanner />}>
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <ErrorBoundary scope="Dashboard" onReset={resetAllData}>
                        <Dashboard />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/study"
                    element={
                      <ErrorBoundary scope="Study Tracker" onReset={resetAllData}>
                        <Study />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/tasks"
                    element={
                      <ErrorBoundary scope="To-Do" onReset={resetAllData}>
                        <Tasks />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/timetable"
                    element={
                      <ErrorBoundary scope="Timetable" onReset={resetAllData}>
                        <Timetable />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/progress"
                    element={
                      <ErrorBoundary scope="Progress" onReset={resetAllData}>
                        <Progress />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/subjects"
                    element={
                      <ErrorBoundary scope="Subjects" onReset={resetAllData}>
                        <Subjects />
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ErrorBoundary scope="Settings" onReset={resetAllData}>
                        <Settings />
                      </ErrorBoundary>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </AppShell>
          </HashRouter>
        </ErrorBoundary>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export function App() {
  return <AppContent />;
}

export default App;
