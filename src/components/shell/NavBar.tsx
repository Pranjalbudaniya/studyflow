import { NavLink } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { NAV_ITEMS } from './navConfig';

const MOBILE_ITEMS = NAV_ITEMS.filter((item) => item.mobilePrimary);

export function NavBar() {
  return (
    <nav className="sf-nav-bar" aria-label="Bottom navigation">
      {MOBILE_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `sf-bar-link ${isActive ? 'active' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <span className="sf-bar-pill">
                <md-ripple />
                <Icon name={item.icon} filled={isActive} size={22} />
              </span>
              <span className="sf-bar-label t-label-small">
                {item.shortLabel}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
