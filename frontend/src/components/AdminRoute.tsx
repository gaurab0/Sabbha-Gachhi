import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { CheckingVerification } from "./ProtectedRoute";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isStaff, staffResolved } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // A direct visit starts with isStaff=false; wait for /auth/me/ before
  // deciding, otherwise staff deep links bounce through the login screen.
  if (!staffResolved) return <CheckingVerification label="Checking staff access…" />;
  if (!isStaff) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
