import { formatDay, isoDate, money } from "../../../lib/formatters";
import type { Entries } from "../../../types";
import { Card } from "@/components/motion/card";

type CalendarPanelProps = {
  month: Date;
  today: string;
  selected: string;
  entries: Entries;
  onSelect: (date: string) => void;
};

export function CalendarPanel({
  month,
  today,
  selected,
  entries,
  onSelect,
}: CalendarPanelProps) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const dayCount = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();

  return (
    <Card
      className="panel calendar-panel"
      role="region"
      aria-labelledby="calendar-title"
    >
      <div className="panel-heading">
        <div>
          <span className="eyebrow">YOUR MONTH AT A GLANCE</span>
          <h2 id="calendar-title">Delivery calendar</h2>
        </div>
        <div className="legend" aria-label="Calendar legend">
          <span>
            <i className="legend-dot delivered-dot" /> Delivered
          </span>
          <span>
            <i className="legend-dot absent-dot" /> Absent
          </span>
          <span>
            <i className="legend-dot unmarked-dot" /> Not set
          </span>
        </div>
      </div>
      <div className="calendar-grid">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((weekday) => (
          <div className="weekday" key={weekday}>
            {weekday}
          </div>
        ))}
        {Array.from({ length: offset }, (_, index) => (
          <div className="calendar-spacer" key={`empty-${index}`} />
        ))}
        {Array.from({ length: dayCount }, (_, index) => {
          const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
          const key = isoDate(date);
          const entry = entries[key];
          const statusClass = entry ? ` ${entry.status}` : "";
          const selectedClass = key === selected ? " selected" : "";
          const todayClass = key === today ? " today" : "";
          const label = entry
            ? entry.status === "absent"
              ? "Absent"
              : `${entry.qty} litres`
            : "No entry";
          const entryDetails = entry
            ? `${money(entry.ratePerLitre)} per litre, amount ${money(entry.amount)}`
            : "";

          return (
            <button
              className={`calendar-day${statusClass}${selectedClass}${todayClass}`}
              type="button"
              key={key}
              aria-label={`${formatDay(key, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}: ${label}${entryDetails ? `, ${entryDetails}` : ""}`}
              title={entryDetails || undefined}
              aria-pressed={key === selected}
              onClick={() => onSelect(key)}
            >
              <span className="day-number">{index + 1}</span>
              <span className="day-quantity">
                {entry
                  ? entry.status === "absent"
                    ? "Absent"
                    : `${entry.qty} L`
                  : "—"}
              </span>
            </button>
          );
        })}
      </div>
      <p className="helper-text">
        Select a date to add or update a delivery. Unmarked dates are not
        counted as absent.
      </p>
    </Card>
  );
}
