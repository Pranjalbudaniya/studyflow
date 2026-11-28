import React from 'react';
import { useLocation } from 'react-router-dom';
import { NavBar } from './NavBar';
import { NavRail } from './NavRail';
import { TopBar, type ActiveTimerBadge } from './TopBar';
import './shell.css';

interface AppShellProps {
  activeTimer?: ActiveTimerBadge | null;
  systemBanner?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ activeTimer, systemBanner, children }: AppShellProps) {
  const { pathname } = useLocation();

  return (
    <div className="sf-shell">
      <NavRail />
      <div className="sf-main-wrap">
        <TopBar activeTimer={activeTimer} />
        {systemBanner}
        <main className="sf-content sf-page-enter" key={pathname}>
          {children}
        </main>
      </div>
      <NavBar />
    </div>
  );
}
