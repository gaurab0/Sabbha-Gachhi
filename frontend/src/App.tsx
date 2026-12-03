import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Cta } from "./components/landing-page/Cta";
import { Faq } from "./components/landing-page/Faq";
import { Hero } from "./components/landing-page/Hero";
import { HowItWorks } from "./components/landing-page/HowItWorks";
import { Privacy } from "./components/landing-page/Privacy";
import { Quotes } from "./components/landing-page/Quotes";
import { SaurathMela } from "./components/landing-page/SaurathMela";
import { Standards } from "./components/landing-page/Standards";
import { Tradition } from "./components/landing-page/Tradition";
import { MithilaDivider } from "./components/MithilaDivider";
import { PublicLayout } from "./routes/PublicLayout";
import { FullyVerifiedRoute, VerifiedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";
import { DEMO_MODE } from "./lib/demo";

/**
 * Route-level code splitting keeps the first visit to the landing page light:
 * registration, verification, status and the panjikar workspace only load
 * when a family actually navigates there.
 */
const AboutPage = lazy(() => import("./components/AboutPage"));
const SupportPage = lazy(() => import("./components/Donation"));
const SaurathMelaPage = lazy(() => import("./components/Mela"));
const PanjikarPage = lazy(() =>
  DEMO_MODE
    ? import("./components/PanjikarPage")
    : import("./components/PanjikarUnavailable"),
);
const RegistrationFlow = lazy(() => import("./components/RegistrationFlow"));
const TokenCheckPage = lazy(() => import("./components/TokenCheckPage"));
const LoginPage = lazy(() =>
  import("./components/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const SignupPage = lazy(() =>
  import("./components/SignupPage").then((m) => ({ default: m.SignupPage })),
);
const RequestInvitePage = lazy(() => import("./components/RequestInvitePage"));
const VerifyEmailPage = lazy(() =>
  import("./components/VerifyEmailPage").then((m) => ({ default: m.VerifyEmailPage })),
);
const PhoneVerifyPage = lazy(() =>
  import("./components/PhoneVerifyPage").then((m) => ({ default: m.PhoneVerifyPage })),
);
const StatusRoute = lazy(() =>
  import("./routes/StatusRoute").then((m) => ({ default: m.StatusRoute })),
);
const ProposalRoute = lazy(() =>
  import("./routes/ProposalRoute").then((m) => ({ default: m.ProposalRoute })),
);
const ConcernRoute = lazy(() =>
  import("./routes/ConcernRoute").then((m) => ({ default: m.ConcernRoute })),
);

const NotFoundPage = lazy(() => import("./components/NotFoundPage"));

/** One place for document titles, so every route is shareable and the tab is
 *  readable. The landing title matches the static <title> in index.html. */
const PAGE_TITLES: Array<[RegExp, string]> = [
  [/^\/$/, "Sabha Gachhi — Saurath Sabha Gachhi Panji Tradition"],
  [/^\/about\/?$/, "Our Mission · Sabha Gachhi"],
  [/^\/mela\/?$/, "Saurath Mela · Sabha Gachhi"],
  [/^\/support\/?$/, "Support the Sabha · Sabha Gachhi"],
  [/^\/status-check\/?$/, "Registration Status · Sabha Gachhi"],
  [/^\/register/, "Registration · Sabha Gachhi"],
  [/^\/status\/match\//, "Proposed Match · Sabha Gachhi"],
  [/^\/status/, "Registration Status · Sabha Gachhi"],
  [/^\/concern\/?$/, "Report a Concern · Sabha Gachhi"],
  [/^\/login\/?$/, "Log In · Sabha Gachhi"],
  [/^\/signup\/?$/, "Activate Your Invitation · Sabha Gachhi"],
  [/^\/request-invite\/?$/, "Request an Invitation · Sabha Gachhi"],
  [/^\/verify-email\/?$/, "Verify Your Email · Sabha Gachhi"],
  [/^\/verify-phone\/?$/, "Verify Your Phone · Sabha Gachhi"],
  [/^\/panjikar/, "Panjikar Workspace · Sabha Gachhi"],
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = PAGE_TITLES.find(([pattern]) => pattern.test(pathname));
    document.title = match?.[1] ?? "Page Not Found · Sabha Gachhi";
  }, [pathname]);

  return null;
}

function RouteFallback() {
  return (
    <main className="column column--narrow page-section" role="status">
      <div className="flex items-center gap-2 text-body text-text/70">
        <span className="spinner" aria-hidden="true" />
        Loading…
      </div>
    </main>
  );
}

function LandingPage() {
  return (
    <main>
      <Hero />
      <MithilaDivider />
      <Tradition />
      <SaurathMela />
      <Quotes />
      <HowItWorks />
      <Standards />
      <MithilaDivider />
      <Privacy />
      <Faq />
      <Cta />
    </main>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <DocumentTitle />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/mela" element={<SaurathMelaPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/status-check" element={<TokenCheckPage />} />
          <Route
            path="/register/*"
            element={
              <VerifiedRoute>
                <RegistrationFlow />
              </VerifiedRoute>
            }
          />
          <Route
            path="/status"
            element={
              <VerifiedRoute>
                <StatusRoute />
              </VerifiedRoute>
            }
          />
          <Route
            path="/status/:reference"
            element={
              <VerifiedRoute>
                <StatusRoute />
              </VerifiedRoute>
            }
          />
          <Route
            path="/status/match/:matchId"
            element={
              <FullyVerifiedRoute>
                <ProposalRoute />
              </FullyVerifiedRoute>
            }
          />
          <Route
            path="/concern"
            element={<ConcernRoute />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/request-invite" element={<RequestInvitePage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/verify-phone" element={<PhoneVerifyPage />} />
        <Route
          path="/panjikar/*"
          element={
            <AdminRoute>
              <PanjikarPage />
            </AdminRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
