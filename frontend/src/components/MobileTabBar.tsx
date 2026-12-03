import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6.5 9.5V20h11V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </svg>
  );
}

function MelaIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20c0-4.5 3.6-8 8-8s8 3.5 8 8" />
      <path d="M12 12V5" />
      <path d="M12 8c-2.6 0-4-1.4-4-3.5C10.6 4.5 12 6 12 8Z" />
      <path d="M12 9.5c2.6 0 4-1.4 4-3.5-2.6 0-4 1.5-4 3.5Z" />
    </svg>
  );
}

function StatusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3.5h7l4 4V20.5H7z" />
      <path d="M14 3.5v4h4" />
      <path d="m9.5 13.5 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

function SupportIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20s-7-4.2-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.8 12 20 12 20Z" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5" />
    </svg>
  );
}

/**
 * Thumb-zone navigation for phones. Hidden from tablet/desktop where the
 * header carries the same routes; auth and flow screens sit outside
 * PublicLayout, so they never show it.
 */
export function MobileTabBar() {
  const { isAuthenticated } = useAuth();

  // The status tab always opens the public check page (which doubles as the
  // dashboard for a signed-in family); the account tab is the dedicated route
  // into the dashboard. Keeping them on separate paths means only one tab at
  // a time can claim the active underline.
  const account = isAuthenticated
    ? { to: "/status", label: "Family" }
    : { to: "/login", label: "Log in" };

  return (
    <nav className="mobile-tabbar" aria-label="Primary mobile navigation">
      <NavLink to="/" end className="mobile-tabbar__item">
        <HomeIcon />
        <span>Home</span>
      </NavLink>
      <NavLink to="/mela" className="mobile-tabbar__item">
        <MelaIcon />
        <span>Mela</span>
      </NavLink>
      <NavLink to="/status-check" className="mobile-tabbar__item">
        <StatusIcon />
        <span>Status</span>
      </NavLink>
      <NavLink to="/support" className="mobile-tabbar__item">
        <SupportIcon />
        <span>Support</span>
      </NavLink>
      <NavLink to={account.to} className="mobile-tabbar__item">
        <AccountIcon />
        <span>{account.label}</span>
      </NavLink>
    </nav>
  );
}
