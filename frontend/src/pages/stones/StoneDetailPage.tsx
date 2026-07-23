import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PageLayout from "../../components/PageLayout";
import { gemstoneApi } from "../../api/endpoints";

interface SectionProps { title: string; children: React.ReactNode; }

function ReviewSection({ title, children }: SectionProps) {
  return (
    <div style={s.sectionWrapper}>
      <div style={s.sectionTitle}>{title}</div>
      <div>{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value?: string | number }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div style={s.row}>
      <span style={s.rowLabel}>{label}</span>
      <span style={s.rowValue}>{value}</span>
    </div>
  );
}

export default function StoneDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [stone, setStone] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    gemstoneApi
      .getById(id)
      .then((res) => setStone(res.data))
      .catch((e) => {
        toast.error(e?.message || "Failed to load this stone");
        navigate("/stones");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <PageLayout maxWidth="var(--container-lg)">
        <p style={s.muted}>Loading…</p>
      </PageLayout>
    );
  }

  if (!stone) return null;

  return (
    <PageLayout maxWidth="var(--container-lg)">
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLeft}>
          <div style={s.thumb}>💎</div>
          <div>
            <h1 style={s.title}>{stone.gemSpecies}</h1>
            <p style={s.code}>Gemstone Code: {stone.gemstoneCode}</p>
          </div>
        </div>
        <div style={s.metaGrid}>
          <div>
            <p style={s.metaLabel}>LOCATION OF MINE</p>
            <p style={s.metaValue}>{stone.locationOfMine || "—"}</p>
          </div>
          <div>
            <p style={s.metaLabel}>WEIGHT</p>
            <p style={s.metaValue}>{stone.weight}{stone.weightUnit}</p>
          </div>
          <div>
            <p style={s.metaLabel}>COLOUR</p>
            <p style={s.metaValue}>{stone.colour}</p>
          </div>
          <div>
            <p style={s.metaLabel}>SHAPE</p>
            <p style={s.metaValue}>{stone.shape}</p>
          </div>
        </div>
      </div>

      <div style={s.divider} />

      {/* Journey */}
      <p style={s.journeyTitle}>MINE TO MARKET JOURNEY</p>
      <div style={s.journeyRow}>
        <div style={s.journeyDate}>
          <p style={s.journeyLabel}>Origin</p>
          <p style={s.journeyDateText}>{new Date(stone.createdAt).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}</p>
        </div>
        <div style={s.journeyCard}>
          <p style={s.journeyCardTitle}>This gemstone record was created</p>
          <p style={s.journeyCardBody}>
            {stone.description || "Gemstones can be found all around the world and are etched in cultures for their beauty, durability and rarity."}
          </p>
        </div>
      </div>

      <div style={{ height: "var(--space-8)" }} />

      {/* Full record */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <ReviewSection title="Stone Information">
          <ReviewRow label="Stone Reference Number" value={stone.stoneReferenceNumber} />
          <ReviewRow label="Weight" value={`${stone.weight} ${stone.weightUnit}`} />
          <ReviewRow label="Shape" value={stone.shape} />
          <ReviewRow label="Height" value={stone.height ? `${stone.height} mm` : undefined} />
          <ReviewRow label="Length" value={stone.length ? `${stone.length} mm` : undefined} />
          <ReviewRow label="Width" value={stone.width ? `${stone.width} mm` : undefined} />
          <ReviewRow label="Colour" value={stone.colour} />
          <ReviewRow label="Gem Species" value={stone.gemSpecies} />
          <ReviewRow label="Transparency" value={stone.transparency} />
          <ReviewRow label="Name of Mine" value={stone.nameOfMine} />
          <ReviewRow label="Location of Mine" value={stone.locationOfMine} />
          <ReviewRow label="Mining Organization" value={stone.miningOrganization} />
          <ReviewRow label="Treatment" value={stone.treatment} />
          <ReviewRow label="Description" value={stone.description} />
        </ReviewSection>

        {(stone.labReportId || stone.labGemSpecies || stone.labComments || stone.labOriginCountry) && (
          <ReviewSection title="Gemlab Information">
            <ReviewRow label="Gem Report Id" value={stone.labReportId} />
            <ReviewRow label="Gem Species" value={stone.labGemSpecies} />
            <ReviewRow label="Surface Condition" value={stone.labSurfaceCondition} />
            <ReviewRow label="Colours" value={stone.labColours} />
            <ReviewRow label="Condition" value={stone.labCondition} />
            <ReviewRow label="Treatment Identified" value={stone.labTreatmentIdentified} />
            <ReviewRow label="Lab Comments" value={stone.labComments} />
            <ReviewRow label="Origin Country" value={stone.labOriginCountry} />
            <ReviewRow label="Microscopic Description" value={stone.labMicroscopicDescription} />
          </ReviewSection>
        )}

        {(stone.partnerOrganization || stone.story || stone.certification) && (
          <ReviewSection title="Additional Information">
            <ReviewRow label="Partner Organization" value={stone.partnerOrganization} />
            <ReviewRow label="Story" value={stone.story} />
            <ReviewRow label="Organisation Information" value={stone.organizationInformation} />
            <ReviewRow label="Organization URL" value={stone.organizationUrl} />
            <ReviewRow label="Other URL" value={stone.otherUrl} />
            <ReviewRow label="Certification" value={stone.certification} />
          </ReviewSection>
        )}

        <ReviewSection title="Tracer Information">
          <ReviewRow label="Tracer Used" value={stone.tracerUsed ? "Yes" : "No"} />
          <ReviewRow label="Type of Tracer" value={stone.tracerType} />
          <ReviewRow label="Reference Number" value={stone.tracerReferenceNumber} />
          <ReviewRow label="Mining Period" value={stone.miningPeriod} />
        </ReviewSection>
      </div>
    </PageLayout>
  );
}

const s: Record<string, React.CSSProperties> = {
  muted: { fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap" as const,
    gap: "var(--space-6)",
    marginBottom: "var(--space-6)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-4)",
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: "var(--radius-lg)",
    backgroundColor: "var(--color-bg-alt)",
    border: "1px solid var(--color-border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2rem",
    flexShrink: 0,
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-2xl)",
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-1)",
  },
  code: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    fontFamily: "var(--font-mono, monospace)",
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, auto)",
    gap: "var(--space-6)",
  },
  metaLabel: {
    fontSize: "0.6875rem",
    color: "var(--color-text-tertiary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: 2,
  },
  metaValue: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
  },
  divider: {
    height: 1,
    backgroundColor: "var(--color-border)",
    marginBottom: "var(--space-8)",
  },
  journeyTitle: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    letterSpacing: "0.06em",
    marginBottom: "var(--space-4)",
  },
  journeyRow: {
    display: "flex",
    gap: "var(--space-6)",
    alignItems: "flex-start",
  },
  journeyDate: {
    minWidth: 100,
  },
  journeyLabel: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-lg)",
    color: "var(--color-text-primary)",
  },
  journeyDateText: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
  },
  journeyCard: {
    flex: 1,
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    padding: "var(--space-5)",
    backgroundColor: "var(--color-surface)",
  },
  journeyCardTitle: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-2)",
  },
  journeyCardBody: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
  },
  sectionWrapper: {
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    backgroundColor: "var(--color-surface)",
  },
  sectionTitle: {
    padding: "var(--space-4) var(--space-5)",
    backgroundColor: "var(--color-bg-alt)",
    borderBottom: "1px solid var(--color-border)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    gap: "var(--space-6)",
    padding: "var(--space-3) var(--space-5)",
    borderBottom: "1px solid var(--color-bg-alt)",
    fontSize: "var(--text-sm)",
  },
  rowLabel: {
    color: "var(--color-text-secondary)",
    flexShrink: 0,
  },
  rowValue: {
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
    textAlign: "right" as const,
  },
};
