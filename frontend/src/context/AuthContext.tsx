import { useEffect, useState } from "react";
import { AuthContext } from "./auth-context";
import {
  fetchMe,
  getAccessToken,
  clearTokens,
  signup as apiSignup,
  login as apiLogin,
} from "../api/auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!getAccessToken());
  const [isStaff, setIsStaff] = useState(false);
  const [staffResolved, setStaffResolved] = useState(() => !getAccessToken());
  const [emailVerified, setEmailVerified] = useState<boolean | null>(null);
  const [phoneVerified, setPhoneVerifiedState] = useState<boolean | null>(null);
  const [phoneVerificationRequired, setPhoneVerificationRequired] = useState<boolean | null>(null);
  const [accessToken, setAccessToken] = useState(() => getAccessToken());

  // On load (and token change), resolve verification state for route guards.
  const refreshVerification = async () => {
    const token = getAccessToken();
    if (!token) {
      setEmailVerified(null);
      setIsStaff(false);
      setStaffResolved(true);
      return;
    }
    try {
      const me = await fetchMe();
      setEmailVerified(me.email_verified);
      setPhoneVerifiedState(me.phone_verified);
      setPhoneVerificationRequired(me.phone_verification_required);
      setIsStaff(me.is_staff);
    } catch {
      // The token is present but unusable (expired or network failure). Drop
      // the session instead of leaving guards waiting on a state that will
      // never resolve.
      clearTokens();
      setAccessToken(null);
      setIsAuthenticated(false);
      setIsStaff(false);
      setEmailVerified(null);
      setPhoneVerifiedState(null);
      setPhoneVerificationRequired(null);
    } finally {
      setStaffResolved(true);
    }
  };

  useEffect(() => {
    refreshVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const login = async (email: string, password: string) => {
    const { access, is_staff, email_verified, phone_verified } = await apiLogin(email, password);
    setAccessToken(access);
    setIsStaff(is_staff);
    setStaffResolved(true);
    setEmailVerified(email_verified);
    setPhoneVerifiedState(phone_verified);
    setIsAuthenticated(true);
    return email_verified;
  };

  const signup = async (email: string, password: string) => {
    const { access, is_staff, email_verified, phone_verified } = await apiSignup(email, password);
    setAccessToken(access);
    setIsStaff(is_staff);
    setStaffResolved(true);
    setEmailVerified(email_verified);
    setPhoneVerifiedState(phone_verified);
    setIsAuthenticated(true);
    return email_verified;
  };

  const setVerified = () => setEmailVerified(true);
  const setPhoneVerified = () => setPhoneVerifiedState(true);

  const logout = () => {
    clearTokens();
    setAccessToken(null);
    setIsStaff(false);
    setStaffResolved(true);
    setEmailVerified(null);
    setPhoneVerifiedState(null);
    setPhoneVerificationRequired(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isStaff,
        staffResolved,
        emailVerified,
        phoneVerified,
        phoneVerificationRequired,
        accessToken,
        login,
        signup,
        refreshVerification,
        setVerified,
        setPhoneVerified,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
