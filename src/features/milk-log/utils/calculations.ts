import { getCycleBounds } from "../../../lib/billing";
import type { BillingCycleStats, Entries, Settings } from "../../../types";

export type MonthlyStats = {
  litres: number;
  absent: number;
  delivered: number;
  pending: number;
  bill: number;
};

export function calculateMonthlyStats(
  entries: Entries,
  month: Date,
  rate: number,
): MonthlyStats {
  const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-`;
  const monthEntries = Object.entries(entries).filter(([date]) =>
    date.startsWith(prefix),
  );
  let litres = 0;
  let absent = 0;
  let delivered = 0;

  for (const [, entry] of monthEntries) {
    if (entry.status === "absent") {
      absent += 1;
    } else {
      delivered += 1;
      litres += Number(entry.qty) || 0;
    }
  }

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  return {
    litres,
    absent,
    delivered,
    pending: daysInMonth - monthEntries.length,
    bill: litres * rate,
  };
}

export function calculateCycleStats(
  entries: Entries,
  settings: Settings,
  today = new Date(),
): BillingCycleStats {
  const bounds = getCycleBounds(today, settings.billingStartDay);
  let litres = 0;
  let days = 0;

  for (const [date, entry] of Object.entries(entries)) {
    if (
      date >= bounds.start &&
      date <= bounds.end &&
      entry.status === "delivered"
    ) {
      litres += Number(entry.qty) || 0;
      days += 1;
    }
  }

  return { ...bounds, litres, days, bill: litres * settings.rate };
}
