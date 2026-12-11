import type { ReactNode } from "react";
import { Card } from "@/components/motion/card";

type StatCardProps = {
  label: string;
  value: string;
  accent?: "green" | "red";
  icon?: ReactNode;
};

export function StatCard({ label, value, accent, icon }: StatCardProps) {
  return (
    <Card
      className={`stat-card${accent ? ` ${accent}` : ""}`}
      size="compact"
      role="group"
      aria-label={label}
    >
      <div className="stat-topline">
        <span className="stat-label">{label}</span>
        {icon && <span className="stat-icon">{icon}</span>}
      </div>
      <strong className="stat-value">{value}</strong>
    </Card>
  );
}
