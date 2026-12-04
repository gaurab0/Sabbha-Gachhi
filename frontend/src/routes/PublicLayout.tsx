import { Outlet } from "react-router-dom";
import { Footer, Navbar } from "../components/chrome";

export function PublicLayout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <div id="main" tabIndex={-1}>
        <Outlet />
      </div>
      <Footer />
    </>
  );
}
