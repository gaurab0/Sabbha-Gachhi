# AGENTS.md — Sabha Gachhi (frontend UI/UX revamp handover)

## What this repo is

Sabha Gachhi: a dowry-free, genealogy-verified Maithil matrimony platform rooted in the
Saurath Sabha Gachhi / Panji tradition. This branch now contains the **completed**
whole-frontend UI/UX revamp ("evolve heritage minimalism") plus a second pass that
rebuilt the landing/dashboard identity, stripped bundle bloat, and rebuilt Docker.

**Source of truth:** `.kilo/plans/1794473214126-ui-ux-revamp.md` — it defines the goal,
phases, constraints, and acceptance criteria.

## Stack & commands

- React 19 + TypeScript + Vite 8, Tailwind v4 (`@tailwindcss/vite`, `@theme` tokens),
  react-router-dom v7, trilingual (English / Hindi / Maithili). **No icon library** —
  the two header icons are inline SVG (`chrome.tsx`).
- Global design system lives in `frontend/src/index.css`.
- Validation gate (run from `frontend/`):
  - `npm run lint` → oxlint (warnings are tolerated; errors must be fixed)
  - `npm run build` → `tsc -b && vite build` (must succeed)
  - `npm run precompress` → writes `.gz` siblings into `dist/` (used by the Docker image)
- Known pre-existing lint warnings (do not chase): `react(set-state-in-effect)` ×2 in
  `VerifyEmailPage.tsx` (lines ~42, ~95 — from the `/me` fetch effects; intentional).
- `node_modules` was reinstalled fresh during this revamp (was root-owned/broken; fixed with
  `rm -rf frontend/node_modules frontend/package-lock.json && npm install`). If installs
  fail with EACCES, that is why.
- `git status` may show unrelated pre-existing changes (`.env.example` deleted,
  `data/compose.yml`, `docker-compose.override.yml` modified). Do not touch those.

## Design constraints (non-negotiable)

- Governing style skill: `skills/mithila-heritage-ui/SKILL.md` (palette, flat surfaces,
  one accent per component, restraint). Design guidance skills installed under
  `.agents/skills/`: `find-skills`, `frontend-design`, `impeccable`,
  `mobile-app-ui-design`, `vercel-react-best-practices`, `performance-optimization`,
  `docker-build-strategies`, `docker-compose-patterns` (installed with
  `npx skills add <repo>@<skill> -y -a opencode`; see `skills-lock.json`). Notes: the
  `impeccable` craft floor bans eyebrows/section numerals and the mobile skill recommends
  glass/shadows/gradients — this repo's editorial brief explicitly overrides both; take
  their principles (thumb zone, 44px targets, status timelines, one authored motion).
- Palette: sindoor maroon `#7A1F2E` (primary), turmeric gold `#DD9A34` (highlights only,
  never small body text on light bg), mango green `#5B7A3A` (links/success), ink `#3B2A1E`,
  warm white `#FDFBF8`, border `#E7E1D8`. These are `@theme` tokens in `index.css`
  (`--color-primary`, `--color-secondary`, `--color-accent`, `--color-text`, `--color-bg`,
  `--color-border`, plus `--color-surface`, `--radius-card`, `--shadow-focus`).
- **Flat heritage-minimal surfaces:** no gradients, no decorative drop shadows. Depth is
  reserved for the modal scrim and focus rings. One accent per component.
- **Editorial voice:** asymmetry over card grids — big serif numerals, hairline rules,
  section eyebrows (`§ 01 — …`), and ruled ledgers instead of boxed panels. Type scale:
  `--text-display` (hero), `--text-section` (section/page headings), `--text-heading`
  (sub-pages), `--text-subheading` (h3), `--text-body`, `--text-eyebrow` (labels).
- **Presentation-only revamp.** Preserve: route paths, form field `name`/`id` attributes,
  API payload keys, auth guard logic, i18n copy (English/Hindi/Maithili) and its keys.
- In `RegistrationFlow.tsx` specifically: do NOT refactor `buildRegistrationPayload`, the
  `COPY` object, `ageFromDob`, or the photo upload / submission flow. Only restyle.

## Done — all revamp phases complete

### Phase 0 — setup
- Installed `find-skills` + `frontend-design` skills via `npx skills add` (into `.agents/skills/`).

### Phase 1 — design tokens & global foundation (`frontend/src/index.css`)
- Evolved `@theme`: fluid type scale (`--text-display` now `clamp(2.1rem, 4.4vw, 3.2rem)`,
  `--text-heading`, `--text-subheading`, `--text-eyebrow`), spacing (`--space-page`,
  `--space-section`), radii (`--radius-control: 8px`, `--radius-card: 14px`,
  `--radius-pill`), `--shadow-focus` (3px primary ring). Body/auth surfaces are flat
  warm white — the old radial washes were removed.
- Base layer: serif/sans stacks include Devanagari fallbacks (`Newsreader` →
  `Noto Serif Devanagari`; `Plus Jakarta Sans` → `Noto Sans Devanagari`), both loaded via
  the Google Fonts import. Refined headings (serif h1/h2, sans h3/h4), link underline
  offset, selection/placeholder contrast.
- Components layer: added `.container--auth`, `.section-header`, `.eyebrow`
  (`::before`/`::after` hairlines, `.eyebrow--left` variant), `.auth-shell` /
  `.auth-shell__*` (page shell for standalone auth/flow screens), `.auth-card` /
  `.auth-card__*`, `.form-grid` (+`--two`), `.form-row`, `.form-actions`, `.btn-ghost`,
  `.btn-subtle`, stronger `.btn-primary`/`.btn-outline` (focus ring, disabled states),
  `.card-link` lift, `.choice-group` / `.choice-option` (`.is-active`), `.alert`
  (+`--info`/`--success`/`--subtle`), `.empty-state`, `.divider`, `.badge` /
  `.badge--success` / `.badge--warning`, upgraded `.input`/`.select`/`.textarea`
  (hover/focus/disabled, sans font), `.data-table` + `.table-wrap`, `.tab`, `.kv-row`,
  `.step-number`, `.quote-block`, `.sr-only`, `.text-balance`/`.text-pretty`.
- Legacy `.mh-*` helper block removed. **No `mh-*` classes remain anywhere.**

### Phase 2 — app shell & primitives
- `chrome.tsx`: flat sticky header, tokenised radii, mobile menu touch targets (44px),
  aligned footer; nav links/routes untouched.
- `MithilaDivider.tsx`: flat hairline + lotus motif (gradients removed).
- `PhotoFrame.tsx`: card radius/hairline border, caption at readable ink opacity.
- `Modal.tsx`: panel aligned to `--radius-card`; focus trap/scroll lock untouched.
- `ErrorBoundary.tsx`: `.eyebrow`/`.alert`/`.btn-*` fallback.
- `ProtectedRoute.tsx`: shared spinner-based "Checking verification…" state instead of
  inline styles (guard logic unchanged).
- `PublicLayout.tsx`: structure/guards unchanged.

### Phase 3 — public pages
- All seven landing sections (`Hero`, `Tradition`, `Quotes`, `HowItWorks`, `Standards`,
  `Privacy`, `Cta`) moved onto `.eyebrow`, `.page-section`, `.container--wide`, `.card`,
  `.quote-block`, `.step-number`; copy preserved.
- `AboutPage.tsx`, `Mela.tsx`, `Donation.tsx`, `TokenCheckPage.tsx`: shared page rhythm,
  `.card` + `.kv-row` detail blocks, `.btn-*` CTAs, readable caption tones.

### Phase 4 — auth & verification screens (embedded `<style>` blocks fully removed)
- `LoginPage.tsx`, `SignupPage.tsx`: rebuilt on `.auth-shell` + `.auth-card`; submit logic
  unchanged (note: `useAuth().login()` returns `boolean` = email_verified, NOT a token
  object — route to `/verify-email` when false; this is the original behavior, preserved).
- `VerifyEmailPage.tsx`, `PhoneVerifyPage.tsx`: migrated off `ve-*` / `vp-*` classes to the
  shared system; OTP inputs are `.input w-10 h-12` on mobile / `sm:w-12 sm:h-14`; badges use
  `.badge--success`/`.badge--warning`; logic (cooldowns, single-flight resend, OTP
  paste/backspace, email/phone change forms) untouched.
- `ReportConcernForm.tsx`: rebuilt on `.auth-shell`/`.choice-option` topic chips; submission
  handler unchanged.
- `MatchProposalScreen.tsx`: rebuilt on `.auth-shell`; `StateBanner` uses `.alert` tones;
  `ContactPanel` uses `.kv-row` inside a semantic `<dl>` card.

### Phase 5 — RegistrationFlow
- Shell: `container--narrow` + `.page-section`, brand eyebrow, new `FlowProgress`
  progress bar (`role="progressbar"`, aria value text, reduced-motion aware).
- All steps migrated to `.field`/`.label`/`.input`/`.select`/`.textarea`/`.form-grid--two`/
  `.form-actions`/`.choice-option`; labels associated with controls (stable ids,
  `useId` in `LineageTree`); language/consent radios expose `aria-checked`.
- `PreferencesStep` migrated; the inline `STYLES` const and its `<style>` render were
  deleted. **No inline style blocks remain in the codebase.**
- `buildRegistrationPayload`, `COPY`, `ageFromDob`, photo upload and submission untouched.

### Phase 6 — status & matches
- `StatusPage.tsx`: state screens use `.empty-state`/`.alert`, verification card uses
  `.card` + `.badge`, match preview uses `.card`, actions use `.btn-*`/`.btn-quiet`.
- `VerificationBadge` uses `.badge`/`.badge--success` with `.badge__dot`.
- `ConfirmWithdrawDialog.tsx`: alert notice + `.select`/`.textarea` + `.form-actions`.
- `MatchDetailsModal.tsx`: semantic contact rows, tokenised photo frame, `.btn-outline`
  copy/close buttons, `.form-actions` accept/decline row.
- Route wrappers are thin and unchanged.

### Phase 7 — Panjikar admin
- `PanjikarPage.tsx`: `.tab` nav with `aria-current`, `.table-wrap`/`.data-table`
  registrations queue, `.card` + `.kv-row` detail and lineage panels, status badges.
- Nested route paths and demo data unchanged.

### Phase 8 — QA / final gate
- Responsive: `.form-grid--two` collapses below 640px, `.form-actions` stacks in DOM
  order (primary at bottom), `.kv-row` stacks, tables scroll inside `.table-wrap`, OTP
  inputs fit narrow phones, long Devanagari inherits Noto fallbacks.
- Focus-visible rings on controls/buttons, `prefers-reduced-motion` respected, progress
  bar and dialogs annotated for assistive tech.
- Contrast: small caption text uses ≥70% ink; warning badges use ink (not gold) for text.
- `npm run lint` → only the two known `VerifyEmailPage` warnings.
- `npm run build` → passes (`tsc -b && vite build`).
- Grep sweeps confirm: no `mh-*`, no `STYLES`, no `<style>` blocks, no gradients,
  no decorative `shadow-*` utilities, no raw `border border-border px-*` panels.

### Phase 9 — editorial identity pass (landing + dashboard)
- New tokens/utilities in `index.css`: `--text-section` (`clamp(1.75rem, 3.2vw, 2.5rem)`),
  `.btn-light` (inverse button for the maroon band), `.defer-paint`
  (`content-visibility: auto` + `contain-intrinsic-size: auto 800px`, applied to the
  `Standards`, `Privacy` and `Quotes` sections — not to `HowItWorks`, whose column is
  `position: sticky`).
- `Hero.tsx`: asymmetric two-column editorial hero — headline/CTAs left, 4:5 portrait
  `PhotoFrame` right (`priority`, `fetchpriority=high`), and a hairline-ruled proof ledger
  (`01 / 02 / 03` serif numerals) instead of three boxes.
- `HowItWorks.tsx`: process rail — sticky left column (eyebrow, heading, havan plate),
  right column of three stages with oversized serif numerals and ruled separators; the
  `*Panjikars*` asterisks now render as real `<em>`.
- `Standards.tsx`: principles carry Roman numerals (I / II / III) with top rules.
- `Privacy.tsx`: two-column — heading/lead left, four numbered disclosure points right.
- `Quotes.tsx`: pull quote with a flat gold opening mark (decorative only, never body text).
- `Cta.tsx`: full-bleed sindoor closing band with the inverse `.btn-light` CTA.
- `PanjikarPage.tsx`: workbench masthead, hairline-separated stat cells with large serif
  numbers, "Latest intake" ledger + open-review aside on the dashboard, structured file
  header on the detail page, two lineage panels, ruled shortlist rows. Route paths and
  demo data unchanged.
- `StatusPage.tsx`, `Mela.tsx`, `Donation.tsx`: page/section headings moved to
  `--text-section` for scale consistency.
- Landing copy is unchanged (only the markdown-ish `*Panjikars*` markers became italics).

### Phase 10 — performance / bloat removal
- Route-level code splitting: `App.tsx` lazy-loads every non-landing route behind one
  `Suspense` + `RouteFallback`; landing sections stay eager.
- `vite.config.ts`: `build.target: 'es2022'`, `modulePreload: { polyfill: false }`, manual
  `vendor-react` chunk. Dev-only `cacheDir` / polling behaviour preserved.
- Fonts: moved from a CSS `@import` to `<link>` + `preconnect` in `index.html`
  (`index.css` now starts with `@import "tailwindcss";`). Plus Jakarta Sans trimmed to
  400/500/600.
- Hero photo preloaded in `index.html` (`imagesrcset`/`imagesizes` must stay in sync with
  `Hero.tsx`'s `HERO_SIZES`).
- Removed unused deps `dom`, `router`, `@phosphor-icons/react`; removed unused assets
  (`public/images/*.jpg` originals, `src/assets/hero.png`, `public/icons.svg`).
- Bundle: 412 kB / 117 kB gzip single chunk → `index` 31 kB + `vendor-react` 258 kB
  (+ small per-route chunks), CSS 49 kB / 9.5 kB gzip.

### Phase 11 — Docker rebuild
- `frontend/Dockerfile`: `COPY --link` for the runtime stages, `NODE_ENV=production` in the
  build stage, and `npm run build && npm run precompress`.
- `frontend/scripts/precompress.mjs`: writes `.gz` siblings for text assets (~334 kB saved).
- `frontend/nginx.conf.template`: `gzip_static on`, `sendfile`/`tcp_nopush`, `http2 on`,
  `^~ /assets/` immutable 1-year caching, 30-day caching for stable image names, single
  `Cache-Control` header (the `expires` directive is not used), security headers preserved.
- Verified with a real container: `/` → gzip + `no-store`, hashed assets → gzip +
  `immutable`, photos → 30-day cache, SPA fallback (`/status`) → `index.html`.
- `frontend/compose.yml` and the root compose files are unchanged in structure (service
  names, ports, healthchecks, networks, volumes preserved).

### Phase 12 — landing enhancement (Saurath Mela)
- Added `components/landing-page/SaurathMela.tsx`, the one part of the tradition the home
  page never covered: the physical Saurath gathering. Placed between `Tradition` and
  `Quotes`, on a `--color-surface` band with a ruled three-row ledger (place / season /
  attendance) and a `btn-outline` link to `/mela`. Section numbering shifted: Method is
  now `§ 03`, Standards `§ 04`, Transparency `§ 05`.
- `App.tsx`: `LandingPage` is now wrapped in `<main>` (it previously rendered sections as
  direct siblings, so the landing page was the only route with no main landmark).
- `index.css`: themed `caret-color` / `accent-color` / `scrollbar-color` from the palette in
  the base layer.
- Installed the `impeccable` design skill from skills.sh into `.agents/skills/impeccable`
  (launcher/context script deliberately not executed; its `reference/craft-floor.md` and
  `reference/polish.md` were read directly). `skills-lock.json` merged at the repo root.
- `npm run lint` → only the two known `VerifyEmailPage` warnings; `npm run build` passes.

### Phase 13 — product-readiness pass
- **Shell:** `PublicLayout` now renders a `.skip-link`, a `ScrollManager` (route changes land at the top,
  hash links settle on their section), and an `.app-main` wrapper that is the skip target and keeps the
  footer at the bottom. `NotFoundPage` + a catch-all route cover unknown URLs; every route has a title
  via the `PAGE_TITLES` map in `App.tsx`.
- **Footer:** rebuilt as a three-zone footer (brand/positioning, Explore, Tradition) with a
  copyright/location bar, `/#…` anchors and a report-a-concern link; the unused `Page` helper was removed.
- **Landing:** new `Faq` section (`§ 06 — Before You Begin`, native `<details>`, `.faq-item` styles);
  closing CTA gains a returning-family status link and an invitation-only/no-fees line.
- **Status:** widened into a family dashboard (masthead, verification aside, registration record ledger,
  ruled match list with state badges, privacy note), uses `<main>`, and its report-concern control now
  navigates to `/concern?ref=…` on routes that do not pass a handler. Expired sessions get a
  "Log in again" action.
- **Panjikar:** `registrations/:id` now resolves the record from `useParams` (it previously always opened
  `REGISTRATIONS[0]`), shows a real not-found state, adds a four-status queue summary, and has a nested
  catch-all for unknown workspace URLs.
- **Auth:** shared `PasswordInput` (show/hide with `aria-pressed`, hint wired through `aria-describedby`);
  login/signup use `<Navigate>` instead of navigating during render, surface errors with `role="alert"`,
  mark fields `aria-invalid`, and signup explains the verification step.
- **Proposals:** `/status/match/:id` now distinguishes load failures from missing proposals (retry action),
  and accept/decline failures show an inline `role="alert"` instead of only `console.error`; decline keeps
  the confirmation open so the family can retry. `proposed_on` is optional-safe.
- **Support form:** amount chips are selectable (`aria-pressed`), the custom amount is controlled, the CTA
  names the chosen amount and is disabled until one exists, and continuing shows an honest no-payment notice.
- **Nav:** mobile menu closes on Escape.
- Validation: `npm run lint` → only the two known `VerifyEmailPage` warnings; `npm run build` passes.

### Phase 14 — mobile-first product pass
- **Mobile navigation:** `MobileTabBar` (5 tabs: Home, Mela, Status, Support, Family/Log in)
  fixed to the thumb zone below 768px, with `aria-current` underline, safe-area padding and
  inline SVG icons. It is hidden on `/register`, `/concern` and `/status/match` (task flows)
  and never renders on standalone auth screens. Footer gets bottom padding so content is not
  covered.
- **Auth:** new `AuthSplit` shell — editorial panel with the saptapadi photograph and trust
  points on the left, the form in a bordered card on the right; below 900px the panel drops
  and a compact brand line takes over. Login/signup rebuilt on it.
- **Signed-out status:** `StatusPage` is now a wrapper; the public `/status-check` route shows
  a log-in/create-account prompt instead of firing an authenticated request and rendering an
  error. `/status` remains gated by `VerifiedRoute`.
- **Motion:** `.route-enter` on the routed wrapper, staggered `.rise` hero entrances, photo
  hover scale, modal fade/panel rise, FAQ answer reveal, tab-bar indicator. All disabled by
  the existing `prefers-reduced-motion` block.
- **Photography:** `PhotoFrame` now renders a thin `--color-surface` mat inside a
  `--radius-media: 6px` frame (mounted-print look) and a calmer caption; hover zoom is
  contained by the frame.
- **Static pages:** new `PageHero` (display headline + mounted photo) applied to About, Mela
  and Support; About gains a three-commitment ledger and a closing CTA band; Mela's long
  essentials values moved from right-aligned `kv-row` to a label/value grid.
- **Performance:** Google Fonts request trimmed (Newsreader 400..600 + italic 400, Devanagari
  400/600, Jakarta 400/600). Measured first load: **431 kB raw / 175 kB gzip** (HTML+CSS+JS+hero),
  latin font files ≈ 250 kB (Newsreader upright+italic ≈ 195 kB, Jakarta ≈ 55 kB); whole `dist`
  1.6 MB, images 1.0 MB. The reported 16 s is consistent with the **dev** container
  (polling + on-demand transforms), not nginx: `vite.config.ts` now pre-warms `main.tsx`/`App.tsx`.
  Full font self-hosting remains the next meaningful win (see Remaining work).

### Phase 15 — polish + interaction fixes (desktop and mobile)
- **Shell / navigation:** `Footer` takes a `withTabBar` prop, so the 4rem bottom reservation
  applies only on layouts that actually render the fixed `MobileTabBar`; task flows
  (`/register`, `/concern`, `/status/match`) and the auth screens no longer end in dead space.
  Mobile footer links are 44px thumb targets. `ScrollManager` now also moves focus to
  `#main-content` after a client-side route change (previously focus stayed on the followed
  link). `MobileTabBar` keeps the Status tab on `/status-check` and the account tab on
  `/status`, so only one tab can claim `aria-current`.
- **Landing:** the hero proof ledger was a 2-column grid on phones, leaving the third item
  orphaned beside a hairline; it is now a single-column ruled ledger below 640px. Hero columns
  rebalance at 768–1023px (`1.15fr / 0.85fr`, tighter gap) so the headline no longer breaks into
  five lines. The closing CTA's status link is a 44px target. Donation amount chips are a 2×2
  grid on phones instead of a ragged wrap.
- **Registration flow:** new `.flow-shell` frame (40rem on phones/tablets, 58rem from 1024px)
  with a sticky `FlowRail` that names all seven steps on wide screens; the compact numbered
  bar remains below 1024px. Progress copy, step focus management, payload building and the photo
  upload/submission path are untouched.
- **Dialogs:** `Modal` now portals to `document.body` (it used to render inside the routed
  wrapper, whose entrance animation creates a stacking context — the fixed tab bar painted over
  it). On phones the dialog is a bottom sheet with a grab handle, safe-area padding and a
  `sheet-in` rise; on desktop it is centred with a 2rem gutter and its action row no longer
  clips at 900px tall viewports. Backdrop clicks now actually close the dialog (the scrim used
  to swallow them); Esc, focus trap, focus restore and scroll lock are unchanged.
- **Status:** a three-stage `StatusRail` (Registered → Panji verification → Introduction) uses
  only existing state (verification + proposals); on phones it is a ruled vertical list with the
  state spelled out, on ≥640px a three-cell strip with dots and screen-reader-only state text.
  Only one stage can be `aria-current` even when a proposal exists before verification.
- **Panjikar:** the workspace has its own thin bar (brand → home, "Panjikar workspace", sign out)
  since it renders outside `PublicLayout`; the registrations queue is a ruled ledger below 640px
  instead of a horizontally scrolling five-column table.
- **Auth-shell screens:** `.auth-shell` top padding now clears the absolutely positioned back
  link, so `/concern` and `/status/match` no longer overlap the lotus mark on phones.
- Validation: `npm run lint` → only the two known `VerifyEmailPage` warnings; `npm run build`
  passes. Visual checks were done with a throwaway Playwright harness outside the repo.

## Remaining work

- Optional manual browser QA on a real device: long Hindi/Maithili strings, real network
  error states, and touch-scroll feel of the mobile bottom sheet. Code-level checks are
  complete, and a desktop/tablet/phone screenshot sweep was run with an ad-hoc Playwright
  harness kept outside the repo (`/tmp/opencode/shots`), so nothing automated ships with it.
- Nothing has been committed. If asked to commit, keep the unrelated pre-existing changes
  listed above out of the commit.

## Traps learned the hard way

- `useAuth().login()` / `signup()` return a **boolean** (`email_verified`), not the token
  payload. Don't access `.email_verified` on the result.
- Big `edit` replacements can leave duplicated tail content behind (happened in
  `LoginPage`, `MatchProposalScreen`, `VerifyEmailPage`). After any large replacement,
  `grep -c "export function <Name>"` and check the file tail; trim duplicates before
  running `tsc`.
- `RegistrationFlow.tsx` no longer defines or renders `STYLES`; do not reintroduce an inline
  `<style>` block.
- `oxlint` is not in `node_modules/.bin` as `oxlint`? It is (devDependency), but run
  `npm run lint` rather than bare `oxlint`.
- Docker: `DOCKER_HOST` in this shell points at a **non-existent podman socket**
  (`/run/user/1000/podman/podman.sock`). The real daemon is `/var/run/docker.sock`, so run
  every Docker command as `env -u DOCKER_HOST docker …`.
- `docker compose build frontend` (default file set) builds the **dev** target, because
  `docker-compose.override.yml` sets `build.target: dev`. The production image is built
  with `env -u DOCKER_HOST docker compose -f docker-compose.yml -f docker-compose.prod.yml
  build frontend` (passing `-f` disables the automatic override). Use `IMAGE_TAG=prod` so
  the prod image does not overwrite the dev tag.- nginx resolves `proxy_pass` hostnames at startup: running the prod image outside the compose network dies with `host not found in upstream "backend"` unless you pass
  `--add-host backend:127.0.0.1`. Also pass `-e BACKEND_UPSTREAM=backend:8000` (compose sets it; the entrypoint otherwise fails with `unknown "backend_upstream" variable`), and give the config tmpfs a writable mode:
  `--tmpfs /etc/nginx/conf.d:rw,noexec,nosuid,size=1m,mode=1777` — at the default 755 the unprivileged entrypoint cannot write `default.conf`.
- Prod frontend rebuild + standalone smoke check:
  `env -u DOCKER_HOST IMAGE_TAG=prod docker compose -f docker-compose.yml -f docker-compose.prod.yml build frontend`,
  then `docker run --rm --add-host backend:127.0.0.1 -e BACKEND_UPSTREAM=backend:8000 -p 8081:8080 ... sabha-frontend:prod`
  and check `Content-Encoding: gzip` with `curl -H 'Accept-Encoding: gzip' -I`.
- `gzip_static on` only helps when the `.gz` siblings exist — they are produced by
  `npm run precompress` during the image build.
- `Modal` renders through `createPortal(..., document.body)`. Do not move it back under the
  route tree: `.app-main` carries the `.route-enter` animation, which creates a stacking
  context, and the fixed `MobileTabBar` (z-45) then paints over the dialog. The scrim and the
  centring wrapper are `pointer-events-none` so the wrapper's backdrop `onMouseDown` can close
  the dialog; the panel re-enables pointer events.
- `.auth-shell__back` is absolutely positioned inside `.auth-shell`; the shell's top padding
  includes `+ 3.5rem` to clear it. If you change the back link height or offset, update that
  padding or the `/concern` and `/status/match` headers will collide with it on phones.
- `RegistrationFlow` swaps the compact `FlowProgress` bar for the desktop `FlowRail` at
  1024px (`display: none` + sticky). The rail is the only step indicator on desktop, so keep
  `aria-current="step"` on exactly one `.flow-rail__step`.
- `StatusRail` must keep exactly one `aria-current="step"`; "Introduction" only becomes current
  when the file is verified *and* a proposal exists.
- `MobileTabBar` intentionally keeps Status on `/status-check` and the account tab on
  `/status`. Pointing both at `/status` underlines two tabs at once.

