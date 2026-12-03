import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { REGISTRATIONS, UNDER_REVIEW } from "../lib/data";
import { useAuth } from "../context/useAuth";

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "verified"
      ? "badge--success"
      : status === "introduced"
        ? "badge--warning"
        : "";
  return <span className={`badge capitalize ${tone}`}>{status}</span>;
}

const queueStats = [
  {
    to: "registrations",
    value: REGISTRATIONS.length,
    label: "Registrations",
  },
  {
    to: "lineage",
    value: 1,
    label: "Open lineage review",
  },
  {
    to: "shortlist",
    value: 2,
    label: "Shortlist candidates",
  },
];

function DashboardHome() {
  return (
    <section>
      <header className="border-b border-border pb-6 sm:pb-8">
        <p className="eyebrow eyebrow--left">Panjikar workspace</p>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <h1 className="m-0 text-section leading-[1.1] text-primary">
              Sabha workbench
            </h1>
            <p className="m-0 mt-3 max-w-[620px] text-body leading-relaxed text-text/80">
              Review registrations, lineage records, and introductions using
              local demonstration data. No records are sent anywhere from this
              frontend.
            </p>
          </div>
          <p className="m-0 font-sans text-[0.68rem] uppercase tracking-[0.14em] text-text/70 sm:text-caption">
            Local demonstration data
          </p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-3 border-y border-border sm:mt-10">
        {queueStats.map((stat, i) => (
          <Link
            key={stat.to}
            to={stat.to}
            className={`group flex flex-col justify-between gap-3 py-4 text-text no-underline hover:text-text sm:gap-6 sm:py-7 ${
              i === 0 ? "pr-3 sm:pr-7" : "border-l border-border pl-3 sm:px-7"
            } ${i === 2 ? "sm:pr-0" : ""}`}>
            <span className="ledger-num font-serif text-[clamp(1.8rem,6vw,3.6rem)] leading-[0.9] text-primary">
              {stat.value}
            </span>
            <span className="flex items-start justify-between gap-2 sm:items-center sm:gap-4">
              <span className="font-sans text-[0.62rem] font-semibold uppercase leading-[1.35] tracking-[0.08em] text-text/70 sm:text-caption sm:tracking-[0.1em]">
                {stat.label}
              </span>
              <span
                aria-hidden="true"
                className="hidden shrink-0 text-primary transition-transform group-hover:translate-x-0.5 sm:inline">
                &rarr;
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-4 border-b border-border pb-3">
            <h2 className="m-0 text-subheading font-semibold">Latest intake</h2>
            <Link to="registrations" className="text-link font-sans text-caption">
              View queue
            </Link>
          </div>
          <ul className="m-0 list-none p-0">
            {REGISTRATIONS.slice(0, 4).map((registration) => (
              <li key={registration.id} className="border-b border-border">
                <Link
                  to={`registrations/${registration.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 text-text no-underline hover:text-primary">
                  <span>
                    <span className="block font-medium">
                      {registration.candidate}
                    </span>
                    <span className="mt-0.5 block font-sans text-caption text-text/70">
                      {registration.id} &middot; {registration.village}
                    </span>
                  </span>
                  <StatusBadge status={registration.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <aside className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <p className="eyebrow eyebrow--left">Open review</p>
          <h2 className="m-0 text-subheading font-semibold">
            {UNDER_REVIEW.registrant.candidate}
          </h2>
          <p className="m-0 mt-1 font-sans text-caption text-text/70">
            {UNDER_REVIEW.registrant.id} &middot;{" "}
            {UNDER_REVIEW.registrant.village}
          </p>
          {UNDER_REVIEW.registrant.note && (
            <p className="m-0 mt-4 text-body leading-relaxed text-text/80">
              {UNDER_REVIEW.registrant.note}
            </p>
          )}
          <Link
            to="lineage"
            className="text-link mt-5 inline-block font-sans text-caption">
            Open lineage file &rarr;
          </Link>
        </aside>
      </div>
    </section>
  );
}

const statusOrder = ["registered", "verified", "introduced", "outcome"] as const;

function Registrations() {
  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="eyebrow eyebrow--left">Intake queue</p>
          <h1 className="m-0 text-section leading-[1.1] text-primary">
            Registrations
          </h1>
        </div>
        <p className="m-0 font-sans text-caption text-text/70">
          {REGISTRATIONS.length} families in the local queue
        </p>
      </header>

      <dl className="mb-8 grid border-y border-border sm:grid-cols-4">
        {statusOrder.map((status, i) => (
          <div
            key={status}
            className={`flex items-baseline justify-between gap-3 py-3 sm:block sm:border-l sm:px-5 sm:first:border-l-0 sm:first:pl-0 ${i > 0 ? "border-t border-border sm:border-t-0" : ""}`}>
            <dt className="font-sans text-eyebrow font-semibold uppercase tracking-[0.12em] text-text/70">
              {status}
            </dt>
            <dd className="ledger-num m-0 font-serif text-[1.5rem] leading-none text-primary sm:mt-2">
              {REGISTRATIONS.filter((r) => r.status === status).length}
            </dd>
          </div>
        ))}
      </dl>

      {/* Phones get a ruled ledger; the full table stays for wider screens,
          where five columns are readable without horizontal scrolling. */}
      <ul className="m-0 list-none border-t border-border p-0 sm:hidden">
        {REGISTRATIONS.map((registration) => (
          <li key={registration.id} className="border-b border-border">
            <Link
              to={`/panjikar/registrations/${registration.id}`}
              className="flex flex-col gap-2 py-4 text-text no-underline hover:text-primary">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
                <span className="font-medium">{registration.candidate}</span>
                <StatusBadge status={registration.status} />
              </span>
              <span className="font-sans text-caption leading-relaxed text-text/70">
                {registration.id} &middot; {registration.village} &middot;{" "}
                <span className="capitalize">{registration.side}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="table-wrap hidden sm:block">
        <table className="data-table">
          <caption className="sr-only">Registration work queue</caption>
          <thead>
            <tr>
              <th scope="col">Candidate</th>
              <th scope="col">Reference</th>
              <th scope="col">Village</th>
              <th scope="col">Side</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {REGISTRATIONS.map((registration) => (
              <tr key={registration.id}>
                <td>
                  <Link
                    to={`/panjikar/registrations/${registration.id}`}
                    className="text-link font-medium">
                    {registration.candidate}
                  </Link>
                </td>
                <td className="font-sans text-caption text-text/70">
                  {registration.id}
                </td>
                <td>{registration.village}</td>
                <td className="capitalize">{registration.side}</td>
                <td>
                  <StatusBadge status={registration.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function RegistrationDetail() {
  const { id } = useParams<{ id: string }>();
  const registration = REGISTRATIONS.find((entry) => entry.id === id);

  if (!registration) {
    return (
      <section>
        <Link to="/panjikar/registrations" className="text-link text-caption">
          &larr; Back to registrations
        </Link>
        <div className="empty-state mt-8">
          <p className="eyebrow">File not found</p>
          <h1 className="m-0 text-section text-primary">
            No registration with that reference
          </h1>
          <p className="max-w-[46ch] text-body leading-relaxed text-text/75">
            The reference may belong to another panjikar's queue, or the file may
            have been archived. Return to the intake list to continue.
          </p>
          <Link to="/panjikar/registrations" className="btn-primary mt-2">
            Return to queue
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <Link to="/panjikar/registrations" className="text-link text-caption">
        &larr; Back to registrations
      </Link>

      <header className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="eyebrow eyebrow--left">Registration file</p>
          <h1 className="m-0 text-section leading-[1.1] text-primary">
            {registration.candidate}
          </h1>
        </div>
        <StatusBadge status={registration.status} />
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card">
          <h2 className="m-0 mb-2 text-subheading font-semibold">
            Family record
          </h2>
          <dl className="m-0">
            <div className="kv-row">
              <dt>Reference</dt>
              <dd>{registration.id}</dd>
            </div>
            <div className="kv-row">
              <dt>Guardian</dt>
              <dd>{registration.guardian}</dd>
            </div>
            <div className="kv-row">
              <dt>Village</dt>
              <dd>{registration.village}</dd>
            </div>
            <div className="kv-row">
              <dt>Side</dt>
              <dd className="capitalize">{registration.side}</dd>
            </div>
            <div className="kv-row">
              <dt>Age</dt>
              <dd>{registration.age}</dd>
            </div>
            <div className="kv-row">
              <dt>Gotra</dt>
              <dd>{registration.gotra}</dd>
            </div>
            <div className="kv-row">
              <dt>Education</dt>
              <dd>{registration.education}</dd>
            </div>
          </dl>
        </div>

        <aside>
          <div className="alert alert--subtle">
            <div>
              <p className="m-0 mb-2 font-sans text-caption font-semibold uppercase tracking-[0.1em] text-text/70">
                Panjikar note
              </p>
              <p className="m-0 text-body leading-relaxed text-text/80">
                {registration.note ??
                  "No open note on this file. Continue with the standard panji cross-check."}
              </p>
            </div>
          </div>
          <Link
            to="/panjikar/registrations"
            className="btn-outline mt-6 inline-flex">
            Return to queue
          </Link>
        </aside>
      </div>
    </section>
  );
}

function LineageReview() {
  return (
    <section>
      <header className="mb-8 border-b border-border pb-6">
        <p className="eyebrow eyebrow--left">Panji verification</p>
        <h1 className="m-0 text-section leading-[1.1] text-primary">
          Lineage review
        </h1>
        <p className="m-0 mt-3 max-w-[620px] text-body leading-relaxed text-text/80">
          {UNDER_REVIEW.registrant.candidate} &middot;{" "}
          {UNDER_REVIEW.registrant.id} &middot;{" "}
          {UNDER_REVIEW.registrant.village}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h2 className="m-0 mb-2 border-b border-border pb-2 font-sans text-caption font-semibold uppercase tracking-[0.1em] text-text/70">
            Candidate family
          </h2>
          <dl className="m-0">
            {UNDER_REVIEW.brideSide.map((entry) => (
              <div key={entry.relation} className="kv-row">
                <dt>{entry.relation}</dt>
                <dd>
                  {entry.name}
                  <span className="mt-0.5 block font-sans text-caption font-normal text-text/70">
                    {entry.village} &middot; {entry.gotra}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="card">
          <h2 className="m-0 mb-2 border-b border-border pb-2 font-sans text-caption font-semibold uppercase tracking-[0.1em] text-text/70">
            Existing household
          </h2>
          <dl className="m-0">
            {UNDER_REVIEW.existingHousehold.map((entry) => (
              <div key={entry.relation} className="kv-row">
                <dt>{entry.relation}</dt>
                <dd>
                  {entry.name}
                  <span className="mt-0.5 block font-sans text-caption font-normal text-text/70">
                    {entry.village} &middot; {entry.gotra}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="alert alert--info mt-8 max-w-[760px]">
        <div>
          <p className="m-0 mb-1 font-sans text-caption font-semibold uppercase tracking-[0.1em] text-text/70">
            Review note
          </p>
          <p className="m-0 text-body leading-relaxed text-text/80">
            {UNDER_REVIEW.registrant.note}
          </p>
        </div>
      </div>
    </section>
  );
}

function Shortlist() {
  return (
    <section>
      <header className="mb-6 border-b border-border pb-4">
        <p className="eyebrow eyebrow--left">Introductions</p>
        <h1 className="m-0 text-section leading-[1.1] text-primary">Shortlist</h1>
        <p className="m-0 mt-3 max-w-[620px] text-body leading-relaxed text-text/80">
          Candidates below are mock records selected for a future introduction
          review.
        </p>
      </header>

      <ul className="m-0 max-w-[880px] list-none border-t border-border p-0">
        {REGISTRATIONS.filter(
          (registration) => registration.status === "verified",
        ).map((registration) => (
          <li key={registration.id} className="border-b border-border">
            <Link
              to={`/panjikar/registrations/${registration.id}`}
              className="flex flex-wrap items-baseline justify-between gap-3 py-5 text-text no-underline hover:text-primary">
              <span>
                <span className="block font-medium">
                  {registration.candidate}
                </span>
                <span className="mt-1 block font-sans text-caption text-text/70">
                  {registration.education} &middot; {registration.gotra}
                </span>
              </span>
              <span className="font-sans text-caption text-text/70">
                {registration.village}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function WorkspaceMissing() {
  return (
    <section className="empty-state">
      <p className="eyebrow">Workspace</p>
      <h1 className="m-0 text-section text-primary">This desk does not exist</h1>
      <p className="max-w-[46ch] text-body leading-relaxed text-text/75">
        The panjikar workspace has four views: dashboard, registrations, lineage
        and shortlist.
      </p>
      <Link to="/panjikar" className="btn-primary mt-2">
        Back to the workbench
      </Link>
    </section>
  );
}

export default function PanjikarPage() {
  const { logout } = useAuth();

  return (
    <div className="min-h-svh bg-bg">
      {/* The workspace lives outside PublicLayout, so it carries its own thin
          bar: a way back to the public site and a way out of the session. */}
      <header className="border-b border-border bg-bg">
        <div className="column column--wide flex items-center justify-between gap-3 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-serif text-[1.25rem] font-medium tracking-[-0.01em] text-primary no-underline hover:text-primary-hover">
              <em>Sabha Gachhi</em>
            </Link>
            <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
            <span className="hidden font-sans text-eyebrow font-semibold uppercase tracking-[0.14em] text-text/70 sm:inline">
              Panjikar workspace
            </span>
          </div>
          <button
            type="button"
            className="btn-outline min-h-[2.75rem] shrink-0 whitespace-nowrap px-4 py-1.5 text-xs tracking-wide"
            onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="column column--wide page-section">
        <nav
          aria-label="Panjikar workspace"
          className="mb-8 grid grid-cols-2 border-b border-border pb-1 sm:mb-10 sm:flex sm:flex-wrap">
          <NavLink to="/panjikar" end className="tab">
            Dashboard
          </NavLink>
          <NavLink to="/panjikar/registrations" className="tab">
            Registrations
          </NavLink>
          <NavLink to="/panjikar/lineage" className="tab">
            Lineage
          </NavLink>
          <NavLink to="/panjikar/shortlist" className="tab">
            Shortlist
          </NavLink>
        </nav>
        <Routes>
          <Route index element={<DashboardHome />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="registrations/:id" element={<RegistrationDetail />} />
          <Route path="lineage" element={<LineageReview />} />
          <Route path="shortlist" element={<Shortlist />} />
          <Route path="*" element={<WorkspaceMissing />} />
        </Routes>
        <Outlet />
      </main>
    </div>
  );
}
