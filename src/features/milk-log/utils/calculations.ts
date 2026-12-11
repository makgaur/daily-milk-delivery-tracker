import { getCycleBounds } from "../../../lib/billing";
import type {
  BillingCycleStats,
  DeliveryStatus,
  Entries,
  Settings,
} from "../../../types";

export type MonthlyAnalyticsDay = {
  date: string;
  day: number;
  status: DeliveryStatus | "unmarked";
  litres: number;
  cumulativeBill: number;
};

export type MonthlyAnalytics = {
  days: MonthlyAnalyticsDay[];
  statuses: {
    delivered: number;
    absent: number;
    unmarked: number;
  };
};

export type MonthlyBillTotal = {
  key: string;
  litres: number;
  bill: number;
};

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
): MonthlyStats {
  const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-`;
  const monthEntries = Object.entries(entries).filter(([date]) =>
    date.startsWith(prefix),
  );
  let litres = 0;
  let absent = 0;
  let delivered = 0;
  let bill = 0;

  for (const [, entry] of monthEntries) {
    if (entry.status === "absent") {
      absent += 1;
    } else {
      delivered += 1;
      litres += Number(entry.qty) || 0;
      bill += Number(entry.amount) || 0;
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
    bill,
  };
}

export function calculateMonthlyAnalytics(
  entries: Entries,
  month: Date,
): MonthlyAnalytics {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const statuses: MonthlyAnalytics["statuses"] = {
    delivered: 0,
    absent: 0,
    unmarked: 0,
  };
  let cumulativeBill = 0;

  const days = Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const entry = entries[date];
    const status = entry?.status ?? "unmarked";
    const litres =
      status === "delivered" ? Number(entry?.qty) || 0 : 0;

    statuses[status] += 1;
    cumulativeBill += status === "delivered" ? Number(entry?.amount) || 0 : 0;

    return {
      date,
      day,
      status,
      litres,
      cumulativeBill,
    };
  });

  return { days, statuses };
}

export function calculateMonthlyBillTrend(
  entries: Entries,
  endMonth: Date,
): MonthlyBillTotal[] {
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(
      endMonth.getFullYear(),
      endMonth.getMonth() - 11 + index,
      1,
    );
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { key, litres: 0, bill: 0 };
  });
  const monthsByKey = new Map(months.map((month) => [month.key, month]));

  for (const [date, entry] of Object.entries(entries)) {
    if (entry.status !== "delivered") continue;
    const month = monthsByKey.get(date.slice(0, 7));
    if (month) {
      const litres = Number(entry.qty) || 0;
      month.litres += litres;
      month.bill += Number(entry.amount) || 0;
    }
  }

  return months.map(({ key, litres, bill }) => ({
    key,
    litres,
    bill,
  }));
}

export function calculateCycleStats(
  entries: Entries,
  settings: Settings,
  today = new Date(),
): BillingCycleStats {
  const bounds = getCycleBounds(today, settings.billingStartDay);
  let litres = 0;
  let bill = 0;
  let days = 0;

  for (const [date, entry] of Object.entries(entries)) {
    if (
      date >= bounds.start &&
      date <= bounds.end &&
      entry.status === "delivered"
    ) {
      litres += Number(entry.qty) || 0;
      days += 1;
      bill += Number(entry.amount) || 0;
    }
  }

  return { ...bounds, litres, days, bill };
}
