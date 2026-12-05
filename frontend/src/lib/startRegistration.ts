import { useAuth } from "../context/useAuth";

/** Where the “Start your registration” action should go for this visitor. */
export function useStartRegistration() {
  const { isAuthenticated, emailVerified } = useAuth();
  if (!isAuthenticated) return "/signup?next=/register";
  if (!emailVerified) return "/verify-email?next=/register";
  return "/register";
}

/** Only allow same-site paths through the ?next= chain. */
export function safeNext(raw: string | null): string | null {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

export function verifyEmailHref(next: string | null): string {
  return next ? `/verify-email?next=${encodeURIComponent(next)}` : "/verify-email";
}

export function verifyPhoneHref(next: string | null): string {
  return next ? `/verify-phone?next=${encodeURIComponent(next)}` : "/verify-phone";
}
