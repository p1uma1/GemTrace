import React from "react";
import NavBar from "./NavBar";

interface PageLayoutProps {
  children: React.ReactNode;
  /** Max width of the content area. Defaults to container-lg (800px) */
  maxWidth?: string;
  /** If true, no top padding — useful for hero sections */
  flush?: boolean;
}

export default function PageLayout({ children, maxWidth = "var(--container-lg)", flush = false }: PageLayoutProps) {
  return (
    <div style={styles.page}>
      <NavBar />
      <main style={{ ...styles.main, paddingTop: flush ? 0 : "var(--space-16)" }}>
        <div style={{ ...styles.content, maxWidth }}>
          {children}
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    backgroundColor: "var(--color-bg)",
    display: "flex",
    flexDirection: "column",
  },
  main: {
    flex: 1,
    paddingBottom: "var(--space-24)",
    paddingLeft: "var(--space-6)",
    paddingRight: "var(--space-6)",
  },
  content: {
    margin: "0 auto",
    width: "100%",
  },
};
