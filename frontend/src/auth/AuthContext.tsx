import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import keycloak from "./keycloak";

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
  login: () => void;
  logout: () => void;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const initialized = React.useRef(false);

  useEffect(() => {
    // Guard against React 18 Strict Mode double-invocation in development,
    // which would cause "A 'Keycloak' instance can only be initialized once".
    if (initialized.current) return;
    initialized.current = true;

    keycloak
      .init({
        pkceMethod: "S256",
        // NOTE: We intentionally do NOT use onLoad: "check-sso" here.
        // That mode creates a hidden iframe pointing to silentCheckSsoRedirectUri
        // which causes remounting cycles while the iframe is loading.
        // Keycloak still detects existing sessions via URL params and
        // session storage without it.
      })
      .then((auth) => {
        setIsAuthenticated(auth);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));

    // Auto-refresh token when it's about to expire
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(60).catch(() => keycloak.login());
    };
  }, []);

  // Stable callbacks — never recreated
  const login  = useCallback(() => keycloak.login(), []);
  const logout = useCallback(
    () => keycloak.logout({ redirectUri: window.location.origin + "/login" }),
    []
  );

  // Memoize the full context value — only changes when auth state actually changes.
  // Without this, every AuthProvider render creates a new value object reference,
  // causing ALL context consumers (NavBar, LoginPage, etc.) to re-render on every tick.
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
      token:   keycloak.token,
      user,
      login,
      logout,
      isAdmin: () => roles.includes("ADMIN"),
    };
  }, [isAuthenticated, isLoading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
