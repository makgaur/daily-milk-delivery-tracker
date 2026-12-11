import { money, litresLabel } from "../../../lib/formatters";
import { Card } from "@/components/motion/card";

type MonthlySummaryProps = {
  litres: number;
  bill: number;
  pendingDays: number;
};

export function MonthlySummary({
  litres,
  bill,
  pendingDays,
}: MonthlySummaryProps) {
  const averageRate = litres > 0 ? bill / litres : 0;

  return (
    <Card className="panel monthly-panel" role="region" aria-labelledby="monthly-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">MONTHLY OVERVIEW</span>
          <h2 id="monthly-title">Billing summary</h2>
        </div>
      </div>
      <div className="summary-list">
        <div>
          <span>Milk delivered</span>
          <strong>{litresLabel(litres)}</strong>
        </div>
        <div>
          <span>Average recorded rate</span>
          <strong>{money(averageRate)} / L</strong>
        </div>
        <div className="summary-total">
          <span>Total recorded amount</span>
          <strong>{money(bill)}</strong>
        </div>
        <div>
          <span>Days not recorded</span>
          <strong>{pendingDays}</strong>
        </div>
      </div>
      <p className="summary-caption">
        Only days with a saved entry are included in your total.
      </p>
    </Card>
  );
}
