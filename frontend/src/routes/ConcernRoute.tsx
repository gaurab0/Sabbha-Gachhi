import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ReportConcernForm from "../components/ReportConcernForm";
import { submitConcernReport } from "../api/registration";
import { useAuth } from "../context/useAuth";

/**
 * /concern is shared from the footer, the 404 page and the status dashboard,
 * so it stays public. A signed-out visitor gets an honest explainer instead
 * of a silent bounce to the login screen; the form itself is account-bound.
 */
function SignedOutConcern() {
  return (
    <main className="page-section">
      <div className="column column--narrow">
        <p className="eyebrow eyebrow--left">Report a concern</p>
        <h1 className="m-0 mb-4 text-section leading-[1.1] text-primary text-balance">
          If something doesn&rsquo;t feel right, tell us.
        </h1>
        <p className="m-0 mb-8 max-w-[48ch] text-body leading-relaxed text-text/80">
          Reports go straight to a panjikar and stay private. To connect a
          report to the right registration — and to reply to you safely — we ask
          you to log in first.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/login" className="btn-primary">
            Log in
          </Link>
          <Link to="/" className="btn-outline">
            Back to home
          </Link>
        </div>
        <div className="card mt-10">
          <p className="eyebrow eyebrow--left">Not registered yet?</p>
          <p className="m-0 mb-5 max-w-[48ch] text-body leading-relaxed text-text/80">
            You can still reach the Sabha through the family that sponsors your
            introduction. If you already have a sponsor, ask them to raise it
            with the panjikar on your behalf.
          </p>
          <Link to="/request-invite" className="btn-outline">
            Request an invitation
          </Link>
        </div>
      </div>
    </main>
  );
}

export function ConcernRoute() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("ref") ?? "";

  if (!isAuthenticated) return <SignedOutConcern />;

  return (
    <ReportConcernForm
      registrationId={reference}
      onSubmit={async (submission) => {
        await submitConcernReport({
          topic: submission.topic,
          description: submission.description,
          contactBack: submission.contactBack,
        });
      }}
      onBackToStatus={() => navigate("/status")}
    />
  );
}
