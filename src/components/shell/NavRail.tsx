import { NavLink } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { NAV_ITEMS } from './navConfig';

export function NavRail() {
  return (
    <aside className="sf-nav-rail" aria-label="Primary navigation">
      <NavLink to="/" className="sf-rail-brand" aria-label="StudyFlow home">
        <span className="sf-rail-logo">
          <Icon name="school" filled size={26} />
        </span>
        <span className="t-label-small">StudyFlow</span>
      </NavLink>

      <nav className="sf-rail-items">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `sf-rail-link ${isActive ? 'active' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <span className="sf-rail-pill">
                  <md-ripple />
                  <Icon name={item.icon} filled={isActive} size={22} />
                </span>
                <span className="sf-rail-label t-label-medium">
                  {item.shortLabel}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
