import React, { createContext, useContext, useEffect, useState } from "react";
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
        onLoad: "check-sso",
        silentCheckSsoRedirectUri: window.location.origin + "/silent-check-sso.html",
        pkceMethod: "S256",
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

  const roles: string[] = (keycloak.tokenParsed as any)?.realm_access?.roles || [];

  const user = isAuthenticated && keycloak.tokenParsed
    ? {
        sub: keycloak.tokenParsed.sub as string,
        email: keycloak.tokenParsed.email as string | undefined,
        firstName: keycloak.tokenParsed.given_name as string | undefined,
        lastName: keycloak.tokenParsed.family_name as string | undefined,
        roles,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        token: keycloak.token,
        user,
        login: () => keycloak.login(),
        logout: () => keycloak.logout({ redirectUri: window.location.origin + "/login" }),
        isAdmin: () => roles.includes("ADMIN"),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
