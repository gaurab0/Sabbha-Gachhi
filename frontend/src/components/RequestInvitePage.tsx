import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthSplit } from "./AuthSplit";

interface InvitationRequest {
  sponsor: string;
  sponsorVillage: string;
  family: string;
  village: string;
  contact: string;
  note: string;
}

const EMPTY_REQUEST: InvitationRequest = {
  sponsor: "",
  sponsorVillage: "",
  family: "",
  village: "",
  contact: "",
  note: "",
};

export default function RequestInvitePage() {
  const [form, setForm] = useState<InvitationRequest>(EMPTY_REQUEST);
  const [submitted, setSubmitted] = useState(false);
  const [working, setWorking] = useState(false);

  const set =
    (key: keyof InvitationRequest) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    };

  const canSubmit = Boolean(
    form.sponsor.trim() &&
      form.sponsorVillage.trim() &&
      form.family.trim() &&
      form.village.trim() &&
      form.contact.trim(),
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setWorking(true);
    // Frontend preview: keep the request on this device rather than pretending
    // a server received it. The real Sabha intake can replace this once the
    // invitation endpoint exists.
    try {
      window.localStorage.setItem(
        "sabha.invitationRequest",
        JSON.stringify({ ...form, requestedAt: new Date().toISOString() }),
      );
    } catch {
      // Storage can be unavailable in private modes; the success screen still
      // explains what to do next.
    }
    setWorking(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <AuthSplit>
        <div className="auth-card">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Request noted</p>
            <h1 className="auth-card__title">Thank you — we&rsquo;ll write back through your sponsor.</h1>
            <p className="auth-card__lead">
              A Sabha trustee reviews every request with the sponsoring family.
              If your family is invited, you&rsquo;ll receive an invitation code
              for the private account.
            </p>
          </header>
          <div className="alert alert--info mb-6">
            <p className="m-0 text-body leading-relaxed text-text/80">
              This preview saved your request on this device only. No message
              has been sent to the Sabha yet.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary">
              I already have a code
            </Link>
            <Link to="/" className="btn-outline">
              Back to home
            </Link>
          </div>
        </div>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit>
      <div className="auth-card">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Invitation request</p>
          <h1 className="auth-card__title">Ask for an introduction</h1>
          <p className="auth-card__lead">
            Access begins with a verified family already inside the Sabha. Tell
            us who is sponsoring your family and how the Sabha can reach you.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-grid">
            <div>
              <label className="label" htmlFor="request-sponsor">
                Sponsor&rsquo;s name
              </label>
              <input
                id="request-sponsor"
                className="input"
                value={form.sponsor}
                onChange={set("sponsor")}
                placeholder="A family already in the Sabha"
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="request-sponsor-village">
                Sponsor&rsquo;s village or relation
              </label>
              <input
                id="request-sponsor-village"
                className="input"
                value={form.sponsorVillage}
                onChange={set("sponsorVillage")}
                placeholder="e.g. Barhara · maternal uncle"
                required
              />
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="label" htmlFor="request-family">
                Your family name
              </label>
              <input
                id="request-family"
                className="input"
                value={form.family}
                onChange={set("family")}
                placeholder="Family or household name"
                autoComplete="family-name"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="request-village">
                Village
              </label>
              <input
                id="request-village"
                className="input"
                value={form.village}
                onChange={set("village")}
                placeholder="Village, district"
                autoComplete="address-level2"
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="request-contact">
              Email or phone
            </label>
            <input
              id="request-contact"
              className="input"
              value={form.contact}
              onChange={set("contact")}
              placeholder="How the Sabha should reach you"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="request-note">
              Anything the Sabha should know <span className="font-normal text-text/70">(optional)</span>
            </label>
            <textarea
              id="request-note"
              className="textarea"
              value={form.note}
              onChange={set("note")}
              placeholder="Family lineage, the panjikar you already work with, or a note for the trustee."
            />
          </div>

          <p className="m-0 font-sans text-caption leading-relaxed text-text/70">
            Requests are reviewed privately. Nothing is shared publicly, and no
            profile exists until your family is invited and registered.
          </p>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={!canSubmit || working}>
            {working ? (
              <span className="flex items-center gap-2">
                <span className="spinner" aria-hidden="true" />
                Sending…
              </span>
            ) : (
              "Send invitation request"
            )}
          </button>
        </form>

        <div className="form-row mt-8">
          <p className="text-body text-text/70">
            Already invited?{" "}
            <Link to="/signup" className="text-link">
              Create your account
            </Link>
          </p>
          <Link to="/login" className="btn-subtle">
            Log in
          </Link>
        </div>
      </div>
    </AuthSplit>
  );
}
