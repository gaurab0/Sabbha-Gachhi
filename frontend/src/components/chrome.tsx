import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className="bg-bg border-b border-border sticky top-0 z-40">
      <div className="column column--wide flex items-center justify-between gap-4 py-3">
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-serif text-[1.25rem] font-medium tracking-[-0.01em] text-primary no-underline hover:text-primary-hover">
          <em>Sabha Gachhi</em>
        </Link>
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 font-sans">
          <NavLink to="/about" className="nav-link">
            About
          </NavLink>
          <NavLink to="/mela" className="nav-link">
            Mela
          </NavLink>
          <NavLink to="/support" className="nav-link">
            Support
          </NavLink>
          {isAuthenticated ? (
            <NavLink to="/status" className="nav-link">
              My family
            </NavLink>
          ) : (
            <NavLink to="/status-check" className="nav-link">
              Status
            </NavLink>
          )}
          <div className="flex items-center gap-2.5 ml-1 shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                className="btn-outline min-h-[2.75rem] whitespace-nowrap px-4 py-1.5 text-xs tracking-wide"
                onClick={logout}>
                Sign out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn-outline min-h-[2.75rem] whitespace-nowrap px-4 py-1.5 text-xs tracking-wide">
                  Log in
                </Link>
                <Link
                  to="/request-invite"
                  className="btn-primary min-h-[2.75rem] whitespace-nowrap px-4 py-1.5 text-xs tracking-wide">
                  Request an invitation
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Phones navigate from the bottom bar; the header keeps the one
            action that matters for conversion (or the account shortcut). */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated ? (
            <Link
              to="/status"
              className="btn-outline min-h-[2.75rem] whitespace-nowrap px-3.5 py-1.5 text-xs tracking-wide">
              My family
            </Link>
          ) : (
            <Link
              to="/request-invite"
              className="btn-primary min-h-[2.75rem] whitespace-nowrap px-3.5 py-1.5 text-xs tracking-wide">
              Request an invitation
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

const CURRENT_YEAR = new Date().getFullYear();

const footerLinks = [
  { to: "/request-invite", label: "Request an invitation" },
  { to: "/about", label: "Our mission" },
  { to: "/mela", label: "Saurath Mela" },
  { to: "/support", label: "Support the Sabha" },
  { to: "/status-check", label: "Registration status" },
];

const traditionLinks = [
  { to: "/#tradition", label: "The panji" },
  { to: "/#how-it-works", label: "Our method" },
  { to: "/#faq", label: "Questions families ask" },
  { to: "/#privacy", label: "Privacy" },
  { to: "/concern", label: "Report a concern" },
];

export function Footer({ withTabBar = false }: { withTabBar?: boolean }) {
  const { isStaff, isAuthenticated, logout } = useAuth();

  return (
    <footer
      className={`border-t border-border${withTabBar ? " footer--tabs" : ""}`}>
      <div className="column column--wide grid grid-cols-2 gap-x-6 gap-y-8 py-9 md:grid-cols-[1.5fr_1fr_1fr] md:gap-16 md:py-14">
        <div className="col-span-2 md:col-span-1">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-serif text-[1.25rem] font-medium tracking-[-0.01em] text-primary no-underline hover:text-primary-hover">
            <em>Sabha Gachhi</em>
          </Link>
          <p className="m-0 mt-2.5 max-w-[34ch] font-sans text-[0.83rem] leading-relaxed text-text/70">
            A private, non-profit continuation of the Saurath Sabha Gachhi panji
            tradition. No fees, no public profiles, no data sale.
          </p>
          <p className="m-0 mt-3 font-sans text-eyebrow font-semibold uppercase tracking-[0.14em] text-text/70">
            Dowry-free &middot; Genealogy-verified
          </p>
        </div>

        <nav aria-label="Explore" className="font-sans">
          <p className="m-0 mb-2 text-eyebrow font-semibold uppercase tracking-[0.14em] text-text/70 md:mb-3">
            Explore
          </p>
          <ul className="m-0 flex list-none flex-col gap-0 p-0 md:gap-2.5">
            {footerLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="nav-link inline-flex">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Tradition and records" className="font-sans">
          <p className="m-0 mb-2 text-eyebrow font-semibold uppercase tracking-[0.14em] text-text/70 md:mb-3">
            Tradition
          </p>
          <ul className="m-0 flex list-none flex-col gap-0 p-0 md:gap-2.5">
            {traditionLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="nav-link inline-flex">
                  {link.label}
                </Link>
              </li>
            ))}
            {isStaff && (
              <li>
                <Link to="/panjikar" className="nav-link inline-flex">
                  Panjikar sign-in
                </Link>
              </li>
            )}
            {isAuthenticated && (
              <li className="md:hidden">
                <button
                  type="button"
                  className="nav-link inline-flex cursor-pointer items-center border-0 bg-transparent font-sans"
                  onClick={logout}>
                  Sign out
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="column column--wide flex flex-wrap items-center justify-between gap-2 py-3.5 font-sans text-[0.78rem] text-text/70 md:py-4">
          <p className="m-0">
            &copy; {CURRENT_YEAR} Sabha Gachhi &middot; Non-profit community trust
          </p>
          <p className="m-0">Saurath, Madhubani &middot; Bihar</p>
        </div>
      </div>
    </footer>
  );
}
