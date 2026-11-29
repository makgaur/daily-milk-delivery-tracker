type StatCardProps = {
  label: string;
  value: string;
  accent?: "green" | "red";
};

export function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <article className={`stat-card${accent ? ` ${accent}` : ""}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </article>
  );
}
