import { Link, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { REGISTRATIONS, UNDER_REVIEW } from '../lib/data'

function DashboardHome() {
  return (
    <section>
      <p className="eyebrow">Panjikar workspace</p>
      <h1 className="flow-title">The workbench</h1>
      <p className="app-lede">
        Review registrations, lineage records, and introductions using local
        demonstration data. Nothing on this screen is sent anywhere.
      </p>

      <dl className="workbench-stats">
        <Link to="registrations">
          <dt>Registrations</dt>
          <dd>{REGISTRATIONS.length}</dd>
        </Link>
        <Link to="lineage">
          <dt>Open lineage review</dt>
          <dd>1</dd>
        </Link>
        <Link to="shortlist">
          <dt>Shortlisted candidates</dt>
          <dd>2</dd>
        </Link>
      </dl>
    </section>
  )
}

function Registrations() {
  return (
    <section>
      <p className="eyebrow">Records</p>
      <h1 className="flow-title">Registrations</h1>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Candidate</th>
              <th scope="col">Reference</th>
              <th scope="col">Village</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {REGISTRATIONS.map((registration) => (
              <tr key={registration.id}>
                <td>
                  <Link to={`/panjikar/registrations/${registration.id}`}>
                    {registration.candidate}
                  </Link>
                </td>
                <td className="tabular">{registration.id}</td>
                <td>{registration.village}</td>
                <td>{registration.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function RegistrationDetail() {
  const registration = REGISTRATIONS[0]
  return (
    <section>
      <Link to="/panjikar/registrations" className="btn-quiet">
        ← Back to registrations
      </Link>
      <p className="eyebrow">Registration</p>
      <h1 className="flow-title">{registration.candidate}</h1>

      <dl className="definition-list">
        <div>
          <dt>Reference</dt>
          <dd className="tabular">{registration.id}</dd>
        </div>
        <div>
          <dt>Guardian</dt>
          <dd>{registration.guardian}</dd>
        </div>
        <div>
          <dt>Village</dt>
          <dd>{registration.village}</dd>
        </div>
        <div>
          <dt>Side</dt>
          <dd>{registration.side}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{registration.age}</dd>
        </div>
        <div>
          <dt>Gotra</dt>
          <dd>{registration.gotra}</dd>
        </div>
        <div>
          <dt>Education</dt>
          <dd>{registration.education}</dd>
        </div>
        {registration.note && (
          <div>
            <dt>Note</dt>
            <dd>{registration.note}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}

function LineageReview() {
  return (
    <section>
      <p className="eyebrow">Open review</p>
      <h1 className="flow-title">Lineage review</h1>
      <p className="app-lede">
        {UNDER_REVIEW.registrant.candidate} · {UNDER_REVIEW.registrant.id}
      </p>

      <div className="lineage-grid">
        <div>
          <h2>Candidate family</h2>
          <dl>
            {UNDER_REVIEW.brideSide.map((entry) => (
              <div key={entry.relation} className="kv-row">
                <dt>{entry.relation}</dt>
                <dd>{entry.name}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>Existing household</h2>
          <dl>
            {UNDER_REVIEW.existingHousehold.map((entry) => (
              <div key={entry.relation} className="kv-row">
                <dt>{entry.relation}</dt>
                <dd>{entry.name}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Shortlist() {
  return (
    <section>
      <p className="eyebrow">Shortlist</p>
      <h1 className="flow-title">Candidates for review</h1>
      <p className="app-lede">
        Mock records selected for a future introduction review.
      </p>
      <ul className="workbench-list">
        {REGISTRATIONS.filter((registration) => registration.status === 'verified').map((registration) => (
          <li key={registration.id}>
            <Link to={`/panjikar/registrations/${registration.id}`}>
              <strong>{registration.candidate}</strong>
              <span>{registration.education} · {registration.gotra}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function PanjikarPage() {
  return (
    <main className="workbench">
      <aside className="workbench__side">
        <Link to="/" className="brand">
          <img src="/images/logo-128.png" alt="" width={34} height={34} />
          <span className="brand__word">Sabha Gachhi</span>
        </Link>
        <p className="workbench-label">Panjikar</p>
        <p className="stamp stamp--clay">Preview data — not live records</p>

        <nav aria-label="Panjikar" className="workbench__nav">
          <NavLink to="/panjikar" end className="nav-link">Dashboard</NavLink>
          <NavLink to="/panjikar/registrations" className="nav-link">Registrations</NavLink>
          <NavLink to="/panjikar/lineage" className="nav-link">Lineage</NavLink>
          <NavLink to="/panjikar/shortlist" className="nav-link">Shortlist</NavLink>
        </nav>

        <p className="workbench-note">
          Local demonstration data. No records leave this browser.
        </p>
      </aside>

      <div className="workbench__main">
        <Routes>
          <Route index element={<DashboardHome />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="registrations/:id" element={<RegistrationDetail />} />
          <Route path="lineage" element={<LineageReview />} />
          <Route path="shortlist" element={<Shortlist />} />
        </Routes>
        <Outlet />
      </div>
    </main>
  )
}
