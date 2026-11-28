import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../ui/Icon';
import { NAV_ITEMS, PAGE_TITLES } from './navConfig';

export interface ActiveTimerBadge {
  label: string;
  running: boolean;
}

interface TopBarProps {
  activeTimer?: ActiveTimerBadge | null;
}

const OVERFLOW_ITEMS = NAV_ITEMS.filter((item) => !item.mobilePrimary);

export function TopBar({ activeTimer }: TopBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resolvedMode, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pageTitle = PAGE_TITLES[pathname] ?? 'StudyFlow';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="sf-topbar">
      <div className="sf-topbar-left">
        <span className="sf-topbar-mobile-brand" aria-hidden="true">
          <Icon name="school" filled size={20} />
        </span>
        <h1 className="sf-topbar-title t-title-large">{pageTitle}</h1>
      </div>

      <div className="sf-topbar-actions">
        {activeTimer && (
          <button
            type="button"
            className="sf-timer-chip m3-interactive"
            onClick={() => navigate('/study')}
            aria-label={`Active study timer ${activeTimer.label}, open Study Tracker`}
          >
            <Icon
              name={activeTimer.running ? 'timelapse' : 'pause_circle'}
              filled
              size={18}
            />
            <span>{activeTimer.label}</span>
          </button>
        )}

        <button
          type="button"
          className="sf-icon-btn m3-interactive"
          onClick={toggleTheme}
          aria-label={
            resolvedMode === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          }
          title={
            resolvedMode === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          }
        >
          <Icon
            name={resolvedMode === 'dark' ? 'light_mode' : 'dark_mode'}
            size={22}
          />
        </button>

        <div className="sf-overflow-wrap" ref={menuRef}>
          <button
            type="button"
            className="sf-icon-btn m3-interactive"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More pages"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <Icon name="more_vert" size={22} />
          </button>

          {menuOpen && (
            <div className="sf-overflow-menu" role="menu">
              {OVERFLOW_ITEMS.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    role="menuitem"
                    className={`sf-overflow-item m3-interactive t-body-medium ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(item.path);
                    }}
                  >
                    <Icon name={item.icon} filled={isActive} size={20} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
