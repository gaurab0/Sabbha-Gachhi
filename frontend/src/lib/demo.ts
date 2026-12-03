/**
 * Build-time demo switches.
 *
 * Demonstration surfaces — the hardcoded invitation code and the fake
 * panjikar records — must not ship to a production deployment unless it is
 * explicitly meant to be a preview. Vite replaces these values at build time,
 * so the demo strings are removed from a normal production bundle.
 *
 * Preview/dev: `VITE_DEMO_MODE=true` (dev is always on).
 * Live invitation code: set `VITE_INVITATION_CODE` in the deploy environment.
 */
export const DEMO_MODE =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true";

const configuredCode = (import.meta.env.VITE_INVITATION_CODE ?? "")
  .trim()
  .toUpperCase();

export const INVITATION_CODE = configuredCode || (DEMO_MODE ? "SABHA-2026" : "");

/** True only when the visible code is the built-in preview code. */
export const IS_DEMO_INVITATION = !configuredCode && DEMO_MODE;
