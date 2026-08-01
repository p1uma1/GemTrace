import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton } from "../../components/FormField";
import { gemstoneApi } from "../../api/endpoints";
import { clearStoneDraft } from "../../lib/stoneWizardDraft";
import { Gem } from "lucide-react";

interface Gemstone {
  id: string;
  gemstoneCode: string;
  stoneReferenceNumber: string;
  gemSpecies: string;
  weight: number;
  weightUnit: string;
  colour: string;
  shape: string;
  createdAt: string;
}

export default function StonesListPage() {
  const navigate = useNavigate();
  const [stones, setStones] = useState<Gemstone[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data))
      .catch((e) => toast.error(e?.message || "Failed to load stones"))
      .finally(() => setLoading(false));
  }, []);

  const startNewStone = () => {
    clearStoneDraft();
    navigate("/stones/new/info");
  };

  return (
    <PageLayout maxWidth="var(--container-xl)">
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Stones</h1>
          <p style={styles.subtitle}>
            Below are all the stones added to GemTrace. Click "Add a New Stone" to add another.
          </p>
        </div>
        <PrimaryButton onClick={startNewStone}>Add a New Stone</PrimaryButton>
      </div>

      <div style={styles.divider} />

      {loading ? (
        <p style={styles.muted}>Loading your stones…</p>
      ) : !stones || stones.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}><Gem size={40} color="#71717A" /></div>
          <p style={styles.emptyTitle}>No stones yet</p>
          <p style={styles.muted}>Add your first gemstone to start building its record.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {stones.map((stone) => (
            <button
              key={stone.id}
              style={styles.card}
              onClick={() => navigate(`/stones/${stone.id}`)}
            >
              <div style={styles.cardThumb}>
                <Gem size={40} color="#18181B" />
              </div>
              <div style={styles.cardBody}>
                <p style={styles.cardTitle}>
                  {stone.gemSpecies} · {stone.weight}{stone.weightUnit}
                </p>
                <p style={styles.cardSubtitle}>{stone.stoneReferenceNumber}</p>
                <p style={styles.cardDate}>
                  {new Date(stone.createdAt).toLocaleDateString()}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </PageLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "var(--space-6)",
    marginBottom: "var(--space-6)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-2)",
  },
  subtitle: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    maxWidth: 520,
    lineHeight: "var(--leading-relaxed)",
  },
  divider: {
    height: 1,
    backgroundColor: "var(--color-border)",
    marginBottom: "var(--space-10)",
  },
  muted: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center" as const,
    padding: "var(--space-20) var(--space-6)",
    border: "1px dashed var(--color-border)",
    borderRadius: "var(--radius-xl)",
  },
  emptyIcon: {
    fontSize: "2.5rem",
    color: "var(--color-text-tertiary)",
    marginBottom: "var(--space-4)",
  },
  emptyTitle: {
    fontSize: "var(--text-lg)",
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
    marginBottom: "var(--space-2)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "var(--space-5)",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left" as const,
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    cursor: "pointer",
    padding: 0,
    fontFamily: "var(--font-sans)",
    transition: "border-color var(--transition-fast), box-shadow var(--transition-fast)",
  },
  cardThumb: {
    height: 140,
    backgroundColor: "var(--color-bg-alt)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderBottom: "1px solid var(--color-border)",
  },
  cardThumbIcon: {
    fontSize: "2.5rem",
  },
  cardBody: {
    padding: "var(--space-4)",
  },
  cardTitle: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-1)",
  },
  cardSubtitle: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    marginBottom: "var(--space-2)",
  },
  cardDate: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
  },
};
