import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Footer, Navbar } from "../components/chrome";
import { MobileTabBar } from "../components/MobileTabBar";

/**
 * Route changes should always land at the top of the page, except when the
 * link carries a hash — then the browser should settle on that section.
 * Setting scroll-behavior to auto for the initial jump avoids animating the
 * whole page when the user moves between routes.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const lastPathname = useRef(pathname);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }

    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, [pathname, hash]);

  // A client-side route change replaces the page without a browser load, so
  // focus would otherwise stay on the link that was just followed. Move it to
  // the new page region and let the next Tab start from the top.
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}

export function PublicLayout() {
  const { pathname } = useLocation();
  // Task flows get the whole screen; browsing routes keep the tab bar.
  const showTabBar =
    !pathname.startsWith("/register") &&
    !pathname.startsWith("/concern") &&
    !pathname.startsWith("/status/match");

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <Navbar />
      <div
        key={pathname}
        id="main-content"
        className="app-main route-enter"
        tabIndex={-1}>
        <Outlet />
      </div>
      <Footer withTabBar={showTabBar} />
      {showTabBar && <MobileTabBar />}
    </>
  );
}
