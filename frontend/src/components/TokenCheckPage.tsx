import StatusPage from "./StatusPage";
import ErrorBoundary from "./ErrorBoundary";

/**
 * TokenCheckPage — the public /status-check route.
 *
 * This is deliberately not a lookup form: registration status is private to
 * the account that registered, and the backend status token is never handed
 * to families. Signed-out visitors get an explainer and a log-in route.
 * StatusPage is wrapped in an ErrorBoundary so an unexpected runtime failure
 * cannot blank the whole page.
 */
export default function TokenCheckPage() {
  return (
    <ErrorBoundary>
      <StatusPage />
    </ErrorBoundary>
  );
}
