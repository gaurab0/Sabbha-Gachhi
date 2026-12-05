import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { DotsThree, House, MagnifyingGlass, MapPin, SealCheck, XIcon } from "@phosphor-icons/react";
import { useAuth } from "../context/useAuth";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";
import { useStartRegistration } from "../lib/startRegistration";

const NAV = [
  { to: "/about", label: "About" },
  { to: "/mela", label: "Mela" },
  { to: "/support", label: "Support" },
  { to: "/status-check", label: "Check status" },
];

export function Navbar() {
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const startHref = useStartRegistration();
  const menuOpen = menuPath === location.pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `mobile-tabbar__item${isActive ? " is-active" : ""}`;
  const statusPath = isAuthenticated ? "/status" : "/status-check";
  const statusActive =
    location.pathname === "/status" || location.pathname.startsWith("/status/") || location.pathname === "/status-check";
  const primaryPath = "/register";
  const primaryActive = location.pathname.startsWith(primaryPath);
  const moreActive =
    menuOpen ||
    (!primaryActive &&
      !statusActive &&
      location.pathname !== "/" &&
      location.pathname !== "/mela");

  return (
    <>
      <header className="public-header">
        <div className="wrap shell flex items-center justify-between gap-6">
          <Link to="/" className="brand" aria-label="Sabha Gachhi, home">
            <img src="/images/logo-128.png" alt="" width={36} height={36} />
            <span className="brand__word">Sabha Gachhi</span>
          </Link>

          <p className="header-locator" aria-hidden="true">
            Saurath · Ashadh
          </p>

          <nav aria-label="Primary" className="nav-desktop">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="nav-link">
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <button type="button" className="btn-outline btn-small" onClick={logout}>
                Sign out
              </button>
            ) : (
              <>
                <Link to="/login" className="nav-link nav-link--quiet">
                  Log in
                </Link>
                <Link to={startHref} className="btn-primary btn-small">
                  Start your registration
                </Link>
              </>
            )}
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="nav-sheet">
            <div className="wrap shell nav-sheet__inner">
              <div className="nav-sheet__top">
                <p className="rail-label">Saurath panji tradition</p>
                <button
                  type="button"
                  className="nav-sheet__close"
                  onClick={() => setMenuPath(null)}
                  aria-label="Close menu"
                >
                  <XIcon size={22} />
                </button>
              </div>
              <nav aria-label="Mobile" className="nav-sheet__links">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="nav-sheet__link"
                    onClick={() => setMenuPath(null)}
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to={isAuthenticated ? "/status" : "/login"}
                  className="nav-sheet__link"
                  onClick={() => setMenuPath(null)}
                >
                  {isAuthenticated ? "Your registration" : "Log in"}
                </Link>
                {isAuthenticated && (
                  <button
                    type="button"
                    className="nav-sheet__link nav-sheet__signout"
                    onClick={() => {
                      logout();
                      setMenuPath(null);
                    }}
                  >
                    Sign out
                  </button>
                )}
              </nav>
              <div className="nav-sheet__foot">
                <Link to={startHref} className="btn-primary" onClick={() => setMenuPath(null)}>
                  Start your registration
                </Link>
                <p>
                  Private, non-profit, and dowry-free. A panjikar reviews both
                  family records before any introduction.
                </p>
              </div>
            </div>
          </div>
        )}
      </header>

      <nav className="mobile-tabbar" aria-label="Mobile">
        <NavLink to="/" end className={tabClass}>
          <House aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/mela" className={tabClass}>
          <MapPin aria-hidden="true" />
          <span>Mela</span>
        </NavLink>
        <NavLink
          to={startHref}
          className={({ isActive }) =>
            `mobile-tabbar__item mobile-tabbar__primary${isActive || primaryActive ? " is-active" : ""}`
          }
        >
          <SealCheck aria-hidden="true" />
          <span>Register</span>
        </NavLink>
        <NavLink
          to={statusPath}
          className={({ isActive }) =>
            `mobile-tabbar__item${isActive || statusActive ? " is-active" : ""}`
          }
        >
          <MagnifyingGlass aria-hidden="true" />
          <span>Status</span>
        </NavLink>
        <button
          type="button"
          className={`mobile-tabbar__item${moreActive ? " is-active" : ""}`}
          onClick={() => setMenuPath(menuOpen ? null : location.pathname)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label="More menu"
        >
          <DotsThree aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}

const FOOTER_LINKS = [
  {
    heading: "Visit",
    links: [
      { to: "/about", label: "The charter" },
      { to: "/mela", label: "Saurath Mela" },
      { to: "/support", label: "Support the work" },
    ],
  },
  {
    heading: "Account",
    links: [
      { to: "/status-check", label: "Check a registration" },
      { to: "/login", label: "Log in" },
      { to: "/register", label: "Start your registration" },
    ],
  },
];

export function Footer() {
  const { isAuthenticated, isStaff, logout } = useAuth();
  const { pathname } = useLocation();
  const isLanding = pathname === "/";
  const startHref = useStartRegistration();

  return (
    <footer className={isLanding ? "public-footer closing" : "public-footer"}>
      <div className="wrap shell footer-inner">
        {isLanding && (
          <section className="closing-grid" aria-labelledby="closing-title">
            <div className="closing-copy">
              <p className="kicker">05 · Begin</p>
              <h2 id="closing-title">Ask your family to open the record.</h2>
              <p className="home-lede">
                Registrations begin by invitation. A panjikar will ask for the
                panji before anything else, and either family may stop at any
                point.
              </p>
              <div className="home-actions">
                <Link to={startHref} className="btn-primary">
                  Start your registration
                </Link>
                <Link to="/status-check" className="btn-outline">
                  Check a registration
                </Link>
              </div>
              <ul className="closing-facts">
                <li>Invitation only</li>
                <li>Dowry-free</li>
                <li>Non-profit</li>
              </ul>
            </div>
            <div className="closing-media">
              <PhotoFrame
                src={photoSrc(PHOTOS.haldiRitual)}
                srcSet={photoSrcSet(PHOTOS.haldiRitual)}
                alt={PHOTOS.haldiRitual.alt}
                width={PHOTOS.haldiRitual.width}
                height={PHOTOS.haldiRitual.height}
                aspectRatio="4 / 5"
                sizes="(max-width: 700px) 100vw, 46vw"
                objectPosition="center 30%"
                priority
              />
            </div>
          </section>
        )}

        <div className="footer-legal">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand">
                <img src="/images/logo-128.png" alt="" width={40} height={40} />
                <span className="brand__word">Sabha Gachhi</span>
              </Link>
              <p>
                A private matrimony service for Maithil families, continuing the
                Saurath Sabha Gachhi panji tradition. Invitation only,
                dowry-free, and non-profit.
              </p>
            </div>

            {FOOTER_LINKS.map((column) => (
              <nav key={column.heading} aria-label={column.heading}>
                <p className="footer-heading">{column.heading}</p>
                <ul className="footer-list">
                  {column.heading === "Account" ? (
                    isAuthenticated ? (
                      <>
                        <li>
                          <Link to="/status">Your registration</Link>
                        </li>
                        <li>
                          <Link to="/status-check">Check a registration</Link>
                        </li>
                        <li>
                          <button type="button" className="footer-signout" onClick={logout}>
                            Sign out
                          </button>
                        </li>
                      </>
                    ) : (
                      column.links.map((link) => (
                        <li key={link.to}>
                          <Link to={link.to}>{link.label}</Link>
                        </li>
                      ))
                    )
                  ) : (
                    column.links.map((link) => (
                      <li key={link.to}>
                        <Link to={link.to}>{link.label}</Link>
                      </li>
                    ))
                  )}
                  {column.heading === "Account" && isStaff && (
                    <li>
                      <Link to="/panjikar">Panjikar sign-in</Link>
                    </li>
                  )}
                </ul>
              </nav>
            ))}
          </div>

          <div className="footer-base">
            <p>Images: Janaki Mandir, Janakpur; Maithil wedding customs.</p>
            <p>Sabha Gachhi is a non-profit community trust. No dowry is asked or accepted.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
