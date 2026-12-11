import { formatDay, money, litresLabel } from "../../../lib/formatters";
import type { BillingCycleStats } from "../../../types";
import { Card } from "@/components/motion/card";

type BillingCyclePanelProps = {
  startDay: number;
  stats: BillingCycleStats;
};

export function BillingCyclePanel({
  startDay,
  stats,
}: BillingCyclePanelProps) {
  return (
    <Card className="panel cycle-panel" role="region" aria-labelledby="cycle-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">CURRENT BILLING PERIOD</span>
          <h2 id="cycle-title">Billing cycle</h2>
        </div>
        <span className="cycle-badge">Starts on {startDay}</span>
      </div>
      <div className="cycle-total">
        <span>Estimated cycle total</span>
        <strong>{money(stats.bill)}</strong>
      </div>
      <div className="cycle-details">
        <div>
          <span>Billing period</span>
          <strong>
            {formatDay(stats.start, { day: "numeric", month: "short" })} –{" "}
            {formatDay(stats.end, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
        </div>
        <div>
          <span>Milk delivered</span>
          <strong>{litresLabel(stats.litres)}</strong>
        </div>
        <div>
          <span>Delivery days</span>
          <strong>{stats.days}</strong>
        </div>
      </div>
    </Card>
  );
}
