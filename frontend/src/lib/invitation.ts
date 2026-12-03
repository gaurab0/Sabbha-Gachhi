/**
 * Invitation-only access, expressed in the frontend.
 *
 * The public site promises that accounts are only opened for families already
 * invited by a sponsor. Until the backend grows an invitation model, the
 * account form asks for the code the Sabha issues and validates it before
 * calling the signup endpoint.
 *
 * The code is configured at build time (`VITE_INVITATION_CODE`). A development
 * build falls back to the demonstration code, which is never present in a
 * normal production bundle.
 */
import {
  INVITATION_CODE,
  IS_DEMO_INVITATION,
} from "./demo";

export const INVITATION_HINT = INVITATION_CODE
  ? IS_DEMO_INVITATION
    ? `Issued by the Sabha to your family. Demonstration code: ${INVITATION_CODE}`
    : "Issued by the Sabha to your family. Enter the code your sponsor or panjikar gave you."
  : "Invitation codes are issued by the Sabha. Ask your sponsor or panjikar to confirm yours.";

export function normalizeInvitationCode(value: string): string {
  return value.trim().toUpperCase();
}

export function isKnownInvitationCode(value: string): boolean {
  return (
    INVITATION_CODE.length > 0 &&
    normalizeInvitationCode(value) === INVITATION_CODE
  );
}
