import { isoDate } from "./formatters";

export function getCycleBounds(today: Date, billingStartDay: number) {
  const startDay = Math.min(28, Math.max(1, Number(billingStartDay) || 17));
  const base =
    today.getDate() >= startDay
      ? new Date(today.getFullYear(), today.getMonth(), 1)
      : new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const start = new Date(base.getFullYear(), base.getMonth(), startDay);
  const next = new Date(base.getFullYear(), base.getMonth() + 1, startDay);
  const end = new Date(next.getFullYear(), next.getMonth(), next.getDate() - 1);
  return { start: isoDate(start), end: isoDate(end) };
}
