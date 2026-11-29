import type { FormEvent } from "react";
import { formatDay } from "../../../lib/formatters";
import type { DeliveryEntry, DeliveryStatus } from "../../../types";

type EntryEditorProps = {
  selectedDate: string;
  entry?: DeliveryEntry;
  status: DeliveryStatus;
  quantity: string;
  note: string;
  defaultQuantity: number;
  onDateChange: (date: string) => void;
  onStatusChange: (status: DeliveryStatus) => void;
  onQuantityChange: (quantity: string) => void;
  onNoteChange: (note: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
};

export function EntryEditor({
  selectedDate,
  entry,
  status,
  quantity,
  note,
  defaultQuantity,
  onDateChange,
  onStatusChange,
  onQuantityChange,
  onNoteChange,
  onSave,
  onClear,
}: EntryEditorProps) {
  return (
    <section className="panel entry-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">DAILY LOG</span>
          <h2>
            {selectedDate
              ? formatDay(selectedDate, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Daily entry"}
          </h2>
        </div>
        <span className={`entry-badge${entry ? " is-saved" : ""}`}>
          <span className="entry-badge-dot" />
          {entry ? "Saved" : "Not recorded"}
        </span>
      </div>
      <form className="entry-form" onSubmit={onSave}>
        <label className="field">
          <span>Date</span>
          <input
            type="date"
            required
            value={selectedDate}
            onChange={(event) => onDateChange(event.target.value)}
          />
        </label>
        <fieldset className="field status-field">
          <legend>Delivery status</legend>
          <div className="status-switch">
            <button
              className={status === "delivered" ? "active delivered-active" : ""}
              type="button"
              aria-pressed={status === "delivered"}
              onClick={() => onStatusChange("delivered")}
            >
              <span aria-hidden="true">✓</span> Delivered
            </button>
            <button
              className={status === "absent" ? "active absent-active" : ""}
              type="button"
              aria-pressed={status === "absent"}
              onClick={() => onStatusChange("absent")}
            >
              <span aria-hidden="true">×</span> Absent
            </button>
          </div>
        </fieldset>
        {status === "delivered" && (
          <label className="field">
            <span>Quantity delivered (litres)</span>
            <input
              type="number"
              min="0.01"
              max="99"
              step="0.01"
              required
              value={quantity}
              placeholder={String(defaultQuantity)}
              onChange={(event) => onQuantityChange(event.target.value)}
            />
          </label>
        )}
        <label className="field">
          <span>
            Note <span className="optional-label">· optional</span>
          </span>
          <input
            type="text"
            maxLength={120}
            placeholder="e.g. Extra milk, late delivery"
            value={note}
            onChange={(event) => onNoteChange(event.target.value)}
          />
        </label>
        <div className="form-actions">
          <button className="button button-primary" type="submit">
            Save entry <span aria-hidden="true">→</span>
          </button>
          <button
            className="button button-quiet"
            type="button"
            disabled={!entry}
            onClick={onClear}
          >
            Clear date
          </button>
        </div>
      </form>
    </section>
  );
}
