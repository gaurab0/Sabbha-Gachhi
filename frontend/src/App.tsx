import { useLayoutEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import AboutPage from "./components/AboutPage";
import SupportPage from "./components/Donation";
import SaurathMelaPage from "./components/Mela";
import PanjikarPage from "./components/PanjikarPage";
import RegistrationFlow from "./components/RegistrationFlow";
import { Cta } from "./components/landing-page/Cta";
import { Hero } from "./components/landing-page/Hero";
import { HowItWorks } from "./components/landing-page/HowItWorks";
import { Privacy } from "./components/landing-page/Privacy";
import { Quotes } from "./components/landing-page/Quotes";
import { Standards } from "./components/landing-page/Standards";
import { Tradition } from "./components/landing-page/Tradition";
import { MithilaDivider } from "./components/MithilaDivider";
import { ConcernRoute } from "./routes/ConcernRoute";
import { ProposalRoute } from "./routes/ProposalRoute";
import { PublicLayout } from "./routes/PublicLayout";
import { StatusRoute } from "./routes/StatusRoute";
import TokenCheckPage from "./components/TokenCheckPage";
import { LoginPage } from "./components/LoginPage";
import { SignupPage } from "./components/SignupPage";
import { FullyVerifiedRoute, VerifiedRoute } from "./components/ProtectedRoute";
import { VerifyEmailPage } from "./components/VerifyEmailPage";
import { PhoneVerifyPage } from "./components/PhoneVerifyPage";
import { AdminRoute } from "./components/AdminRoute";

function LandingPage() {
  return (
    <>
      <Hero />
      <MithilaDivider />
      <Tradition />
      <Quotes />
      <HowItWorks />
      <Standards />
      <MithilaDivider />
      <Privacy />
      <Cta />
    </>
  );
}

function RouteScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const currentKey = useRef(location.key);

  useLayoutEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const previousKey = currentKey.current;
    positions.current.set(previousKey, window.scrollY);

    if (navigationType === "POP") {
      window.scrollTo(0, positions.current.get(location.key) ?? 0);
    } else if (location.hash) {
      const anchorId = decodeURIComponent(location.hash.slice(1));
      document.getElementById(anchorId)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }

    currentKey.current = location.key;

    // Keep scroll history bounded during long sessions.
    if (positions.current.size > 30) {
      const oldestKey = positions.current.keys().next().value;
      if (oldestKey && oldestKey !== location.key) positions.current.delete(oldestKey);
    }
  }, [location.hash, location.key, navigationType]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteScrollManager />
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
            element={
              <VerifiedRoute>
                <ConcernRoute />
              </VerifiedRoute>
            }
          />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/verify-phone" element={<PhoneVerifyPage />} />
        <Route path="/panjikar/*" element={<AdminRoute><PanjikarPage /></AdminRoute>} />
      </Routes>
    </>
  );
}
