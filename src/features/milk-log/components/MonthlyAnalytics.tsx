import { useMemo, type ReactNode } from "react";
import { Card } from "@/components/motion/card";
import { formatDay, litresLabel, money } from "../../../lib/formatters";
import type { Entries } from "../../../types";
import {
  calculateMonthlyAnalytics,
  calculateMonthlyBillTrend,
  type MonthlyBillTotal,
} from "../utils/calculations";

type MonthlyAnalyticsProps = {
  entries: Entries;
  month: Date;
  rate: number;
};

const chartHeight = 220;
const chartTop = 12;
const chartBottom = 28;
const chartLeft = 48;
const chartRight = 16;

function isLabelledDay(day: number, lastDay: number) {
  return day === 1 || day % 5 === 0 || day === lastDay;
}

function chartY(value: number, max: number) {
  const plotHeight = chartHeight - chartTop - chartBottom;
  return chartTop + plotHeight * (1 - value / max);
}

function ChartPanel({
  eyebrow,
  title,
  children,
  caption,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  caption: string;
}) {
  const titleId = `analytics-${title.toLowerCase().replaceAll(" ", "-")}`;

  return (
    <Card
      className="panel analytics-panel"
      role="region"
      aria-labelledby={titleId}
    >
      <div className="panel-heading">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id={titleId}>{title}</h2>
        </div>
      </div>
      {children}
      <p className="analytics-caption">{caption}</p>
    </Card>
  );
}

function DailyLitresChart({
  days,
}: {
  days: ReturnType<typeof calculateMonthlyAnalytics>["days"];
}) {
  const dayCount = days.length;
  const plotWidth = dayCount * 22;
  const width = chartLeft + plotWidth + chartRight;
  const plotHeight = chartHeight - chartTop - chartBottom;
  const maxLitres = Math.max(1, ...days.map(({ litres }) => litres));
  const barWidth = Math.min(13, (plotWidth / dayCount) * 0.62);
  const yTicks = [0, maxLitres / 2, maxLitres];

  return (
    <div
      className="analytics-chart-viewport"
      tabIndex={0}
      role="region"
      aria-label="Daily litres chart; scroll horizontally to inspect dates"
    >
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${chartHeight}`}
        role="img"
        aria-label={`Daily milk delivered in litres for all ${dayCount} days of the selected month`}
      >
        <title>Daily milk delivered</title>
        <desc>
          Bar chart of litres delivered each day. Days without a recorded
          delivery are shown at the baseline.
        </desc>
        {yTicks.map((tick, index) => {
          const y = chartY(tick, maxLitres);
          return (
            <g key={`tick-${index}`}>
              <line
                className="analytics-grid-line"
                x1={chartLeft}
                x2={width - chartRight}
                y1={y}
                y2={y}
              />
              <text className="analytics-axis-label" x={chartLeft - 7} y={y + 3} textAnchor="end">
                {tick.toLocaleString("en-IN", {
                  maximumFractionDigits: 1,
                })}
              </text>
            </g>
          );
        })}
        {days.map(({ date, day, litres }, index) => {
          const x = chartLeft + index * (plotWidth / dayCount);
          const actualHeight = chartTop + plotHeight - chartY(litres, maxLitres);
          const barHeight = litres === 0 ? 2 : actualHeight;
          const y = chartTop + plotHeight - barHeight;
          return (
            <g key={date}>
              <rect
                className="analytics-bar"
                x={x + (plotWidth / dayCount - barWidth) / 2}
                y={y}
                width={barWidth}
                height={Math.max(0, barHeight)}
                rx={3}
              >
                <title>
                  {formatDay(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                  : {litresLabel(litres)}
                </title>
              </rect>
              {isLabelledDay(day, dayCount) && (
                <text
                  className="analytics-axis-label"
                  x={x + plotWidth / dayCount / 2}
                  y={chartHeight - 8}
                  textAnchor="middle"
                >
                  {day}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CumulativeBillChart({
  days,
}: {
  days: ReturnType<typeof calculateMonthlyAnalytics>["days"];
}) {
  const dayCount = days.length;
  const plotWidth = dayCount > 1 ? (dayCount - 1) * 22 : 0;
  const width = chartLeft + plotWidth + chartRight;
  const maxBill = Math.max(1, ...days.map(({ cumulativeBill }) => cumulativeBill));
  const points = days.map(({ cumulativeBill }, index) => {
    const x = chartLeft + (dayCount > 1 ? index * (plotWidth / (dayCount - 1)) : 0);
    return { x, y: chartY(cumulativeBill, maxBill) };
  });
  const path = points
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");

  return (
    <div
      className="analytics-chart-viewport"
      tabIndex={0}
      role="region"
      aria-label="Cumulative bill chart; scroll horizontally to inspect dates"
    >
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${chartHeight}`}
        role="img"
        aria-label={`Cumulative estimated bill for ${dayCount} days, reaching ${money(days.at(-1)?.cumulativeBill ?? 0)}`}
      >
        <title>Cumulative estimated bill</title>
        <desc>
          Line chart of the estimated bill as deliveries are recorded through
          the selected month.
        </desc>
        {[0, maxBill / 2, maxBill].map((tick, index) => {
          const y = chartY(tick, maxBill);
          return (
            <g key={`tick-${index}`}>
              <line
                className="analytics-grid-line"
                x1={chartLeft}
                x2={width - chartRight}
                y1={y}
                y2={y}
              />
              <text className="analytics-axis-label" x={chartLeft - 7} y={y + 3} textAnchor="end">
                {money(tick)}
              </text>
            </g>
          );
        })}
        <path className="analytics-line" d={path} />
        {days.map(({ date, day, cumulativeBill }, index) => (
          <g key={date}>
            <circle
              className="analytics-point"
              cx={points[index].x}
              cy={points[index].y}
              r={2.5}
            >
              <title>
                {formatDay(date, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                : {money(cumulativeBill)}
              </title>
            </circle>
            {isLabelledDay(day, dayCount) && (
              <text
                className="analytics-axis-label"
                x={points[index].x}
                y={chartHeight - 8}
                textAnchor="middle"
              >
                {day}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function MonthlyBillTrendChart({
  months,
}: {
  months: MonthlyBillTotal[];
}) {
  const monthCount = months.length;
  const plotWidth = monthCount * 42;
  const chartLeft = 62;
  const width = chartLeft + plotWidth + chartRight;
  const plotHeight = chartHeight - chartTop - chartBottom;
  const maxBill = Math.max(1, ...months.map(({ bill }) => bill));
  const slotWidth = plotWidth / monthCount;

  return (
    <div
      className="analytics-chart-viewport"
      tabIndex={0}
      role="region"
      aria-label="Monthly bill trend; scroll horizontally to inspect months"
    >
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${chartHeight}`}
        role="img"
        aria-label={`Estimated delivery bills by calendar month for the 12 months ending ${formatDay(`${months[monthCount - 1].key}-01`, { month: "long", year: "numeric" })}`}
      >
        <title>Estimated bill by calendar month</title>
        <desc>
          Each bar totals delivered milk for one calendar month and uses the
          currently configured rate, independent of billing-cycle dates.
        </desc>
        {[0, maxBill / 2, maxBill].map((tick, index) => {
          const y = chartY(tick, maxBill);
          return (
            <g key={`tick-${index}`}>
              <line
                className="analytics-grid-line"
                x1={chartLeft}
                x2={width - chartRight}
                y1={y}
                y2={y}
              />
              <text className="analytics-axis-label" x={chartLeft - 7} y={y + 3} textAnchor="end">
                {money(tick)}
              </text>
            </g>
          );
        })}
        {months.map(({ key, litres, bill }, index) => {
          const x = chartLeft + index * slotWidth;
          const actualHeight = chartTop + plotHeight - chartY(bill, maxBill);
          const barHeight = bill === 0 ? 2 : actualHeight;
          const y = chartTop + plotHeight - barHeight;
          return (
            <g key={key}>
              <rect
                className="analytics-bar"
                x={x + (slotWidth - 22) / 2}
                y={y}
                width={22}
                height={Math.max(0, barHeight)}
                rx={3}
              >
                <title>
                  {formatDay(`${key}-01`, {
                    month: "long",
                    year: "numeric",
                  })}
                  : {money(bill)} ({litresLabel(litres)})
                </title>
              </rect>
              <text
                className="analytics-axis-label"
                x={x + slotWidth / 2}
                y={chartHeight - 8}
                textAnchor="middle"
              >
                {formatDay(`${key}-01`, {
                  month: "short",
                  year: "2-digit",
                })}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DeliveryStatusChart({
  statuses,
  dayCount,
}: {
  statuses: ReturnType<typeof calculateMonthlyAnalytics>["statuses"];
  dayCount: number;
}) {
  const segments = [
    { key: "delivered", label: "Delivered", count: statuses.delivered },
    { key: "absent", label: "Absent", count: statuses.absent },
    { key: "unmarked", label: "Unmarked", count: statuses.unmarked },
  ];

  return (
    <>
      <div
        className="analytics-status-bar"
        role="img"
        aria-label={`Delivery status across ${dayCount} days: ${statuses.delivered} delivered, ${statuses.absent} absent, ${statuses.unmarked} unmarked`}
      >
        {segments.map(({ key, label, count }) => (
          <span
            className={`analytics-status-segment ${key}`}
            key={key}
            style={{ width: `${(count / dayCount) * 100}%` }}
            title={`${label}: ${count} days`}
          />
        ))}
      </div>
      <ul className="analytics-status-list">
        {segments.map(({ key, label, count }) => (
          <li key={key}>
            <span className={`analytics-status-dot ${key}`} aria-hidden="true" />
            <span>{label}</span>
            <strong>{count}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export function MonthlyAnalytics({
  entries,
  month,
  rate,
}: MonthlyAnalyticsProps) {
  const analytics = useMemo(
    () => calculateMonthlyAnalytics(entries, month, rate),
    [entries, month, rate],
  );
  const billTrend = useMemo(
    () => calculateMonthlyBillTrend(entries, month, rate),
    [entries, month, rate],
  );

  return (
    <section className="analytics-grid" aria-label="Monthly analytics">
      <ChartPanel
        eyebrow="DAILY DELIVERIES"
        title="Milk delivered"
        caption="Each bar represents a calendar day; scroll horizontally on narrow screens."
      >
        <DailyLitresChart days={analytics.days} />
      </ChartPanel>
      <ChartPanel
        eyebrow="BILLING TREND"
        title="Cumulative estimated bill"
        caption="The total increases only on days with a recorded delivery."
      >
        <CumulativeBillChart days={analytics.days} />
      </ChartPanel>
      <ChartPanel
        eyebrow="LAST 12 CALENDAR MONTHS"
        title="Monthly bill trend"
        caption="Shows the 12 calendar months ending in the selected month; totals use the current rate, independent of billing-cycle dates."
      >
        <MonthlyBillTrendChart months={billTrend} />
      </ChartPanel>
      <ChartPanel
        eyebrow="MONTHLY BREAKDOWN"
        title="Delivery status"
        caption="Unmarked days include every date without an entry in the selected month."
      >
        <DeliveryStatusChart
          statuses={analytics.statuses}
          dayCount={analytics.days.length}
        />
      </ChartPanel>
    </section>
  );
}
