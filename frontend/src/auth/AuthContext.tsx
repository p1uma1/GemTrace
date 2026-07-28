import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import keycloak from "./keycloak";
import { participantApi } from "../api/endpoints";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | undefined;
  user: {
    sub: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    roles: string[];
  } | null;
  participant: any | null;
  participantStatus: string | null;
  isParticipantLoading: boolean;
  fetchParticipant: () => Promise<void>;
  login: () => void;
  register: () => void;
  logout: () => void;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [participant, setParticipant] = useState<any | null>(null);
  const [participantStatus, setParticipantStatus] = useState<string | null>(null);
  const [isParticipantLoading, setIsParticipantLoading] = useState(false);

  const initialized = React.useRef(false);

  const fetchParticipant = useCallback(async () => {
    if (!keycloak.authenticated) {
      setParticipant(null);
      setParticipantStatus(null);
      return;
    }
    setIsParticipantLoading(true);
    try {
      const res = await participantApi.getMe();
      setParticipant(res.data);
      setParticipantStatus(res.data.accountStatus || "PROFILE_INCOMPLETE");
    } catch {
      setParticipant(null);
      setParticipantStatus("NOT_FOUND");
    } finally {
      setIsParticipantLoading(false);
    }
  }, []);

  useEffect(() => {
    // Guard against React 18 Strict Mode double-invocation in development
    if (initialized.current) return;
    initialized.current = true;

    keycloak
      .init({
        onLoad: "check-sso",
        silentCheckSsoRedirectUri: window.location.origin + "/silent-check-sso.html",
        pkceMethod: "S256",
      })
      .then((auth) => {
        setIsAuthenticated(auth);
        setIsLoading(false);
        if (auth) {
          fetchParticipant();
        }
      })
      .catch(() => setIsLoading(false));

    // Auto-refresh token when it's about to expire
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(60).catch(() => keycloak.login());
    };
  }, [fetchParticipant]);

  // Stable callbacks — never recreated
  const login    = useCallback(() => keycloak.login(), []);
  const register = useCallback(
    () => keycloak.register({ redirectUri: window.location.origin + "/onboarding/profile" }),
    []
  );
  const logout = useCallback(
    () => keycloak.logout({ redirectUri: window.location.origin + "/login" }),
    []
  );

  const value = useMemo<AuthContextType>(() => {
    const roles: string[] = (keycloak.tokenParsed as any)?.realm_access?.roles ?? [];

    const user =
      isAuthenticated && keycloak.tokenParsed
        ? {
            sub:       keycloak.tokenParsed.sub as string,
            email:     keycloak.tokenParsed.email as string | undefined,
            firstName: keycloak.tokenParsed.given_name as string | undefined,
            lastName:  keycloak.tokenParsed.family_name as string | undefined,
            roles,
          }
        : null;

    return {
      isAuthenticated,
      isLoading,
      token: keycloak.token,
      user,
      participant,
      participantStatus,
      isParticipantLoading,
      fetchParticipant,
      login,
      register,
      logout,
      isAdmin: () => roles.includes("ADMIN"),
    };
  }, [isAuthenticated, isLoading, participant, participantStatus, isParticipantLoading, fetchParticipant, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
