import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function NavBar() {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        {/* Logo */}
        <Link to="/" style={styles.logoLink}>
          <span style={styles.logoGem}>◈</span>
          <span style={styles.logoText}>GemTrace</span>
        </Link>

        {/* Right side */}
        <div style={styles.right}>
          {isAuthenticated ? (
            <>
              {isAdmin() && (
                <button
                  style={styles.linkBtn}
                  onClick={() => navigate("/admin/participants")}
                >
                  Admin
                </button>
              )}
              <button
                style={styles.linkBtn}
                onClick={() => navigate("/stones")}
              >
                Stones
              </button>
              <button
                style={styles.linkBtn}
                onClick={() => navigate("/application-status")}
              >
                My Application
              </button>
              <span style={styles.divider} />
              <span style={styles.userEmail}>{user?.email}</span>
              <button style={styles.btnSecondary} onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.linkBtn}>
                Log in
              </Link>
              <Link to="/register" style={styles.btnPrimary}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    position: "sticky",
    top: 0,
    zIndex: 100,
    backgroundColor: "var(--color-surface)",
    borderBottom: "1px solid var(--color-border)",
    height: "var(--navbar-height)",
    display: "flex",
    alignItems: "center",
  },
  inner: {
    width: "100%",
    maxWidth: "var(--container-2xl)",
    margin: "0 auto",
    padding: "0 var(--space-6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoLink: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-2)",
    textDecoration: "none",
    color: "var(--color-text-primary)",
  },
  logoGem: {
    fontSize: "1.25rem",
    color: "var(--color-text-primary)",
  },
  logoText: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-xl)",
    fontWeight: "var(--weight-regular)" as any,
    letterSpacing: "-0.01em",
    color: "var(--color-text-primary)",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-4)",
  },
  linkBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontFamily: "var(--font-sans)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-secondary)",
    padding: "var(--space-2) var(--space-3)",
    textDecoration: "none",
    borderRadius: "var(--radius-base)",
    transition: "color var(--transition-fast)",
    display: "inline-flex",
    alignItems: "center",
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: "var(--color-border)",
    display: "inline-block",
  },
  userEmail: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    maxWidth: 180,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  btnPrimary: {
    backgroundColor: "var(--color-accent)",
    color: "var(--color-text-inverse)",
    border: "none",
    borderRadius: "var(--radius-base)",
    padding: "var(--space-2) var(--space-5)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    transition: "background-color var(--transition-fast)",
    fontFamily: "var(--font-sans)",
  },
  btnSecondary: {
    backgroundColor: "transparent",
    color: "var(--color-text-primary)",
    border: "1px solid var(--color-border-input)",
    borderRadius: "var(--radius-base)",
    padding: "var(--space-2) var(--space-4)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    cursor: "pointer",
    fontFamily: "var(--font-sans)",
    transition: "border-color var(--transition-fast)",
  },
};
