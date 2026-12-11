import type { FormEvent } from "react";
import { Check, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import { Card } from "@/components/motion/card";
import { Input } from "@/components/motion/input";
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

const inputClassNames = {
  label: "px-0 text-xs font-medium text-muted-foreground",
  field: "h-11 rounded-xl border-border bg-background",
  input: "text-sm",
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
    <Card className="panel entry-panel" role="region" aria-labelledby="entry-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">DAILY LOG</span>
          <h2 id="entry-title">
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
        <Input
          label="Delivery date"
          type="date"
          required
          value={selectedDate}
          classNames={inputClassNames}
          onChange={onDateChange}
        />
        <fieldset className="field status-field">
          <legend>Delivery status</legend>
          <div className="status-switch">
            <Button
              className={status === "delivered" ? "active delivered-active" : ""}
              variant="outline"
              size="sm"
              type="button"
              aria-pressed={status === "delivered"}
              onClick={() => onStatusChange("delivered")}
            >
              <Check aria-hidden="true" size={15} /> Delivered
            </Button>
            <Button
              className={status === "absent" ? "active absent-active" : ""}
              variant="outline"
              size="sm"
              type="button"
              aria-pressed={status === "absent"}
              onClick={() => onStatusChange("absent")}
            >
              <span aria-hidden="true">×</span> Absent
            </Button>
          </div>
        </fieldset>
        {status === "delivered" && (
          <Input
            label="Quantity delivered (litres)"
            type="number"
            min="0.01"
            max="99"
            step="0.01"
            required
            value={quantity}
            placeholder={String(defaultQuantity)}
            classNames={inputClassNames}
            onChange={onQuantityChange}
          />
        )}
        <Input
          label="Note (optional)"
          type="text"
          maxLength={120}
          placeholder="e.g. Extra milk, late delivery"
          value={note}
          classNames={inputClassNames}
          onChange={onNoteChange}
        />
        <div className="form-actions">
          <Button className="button-primary" type="submit">
            <Save aria-hidden="true" size={16} />
            Save entry
          </Button>
          <Button
            className="button button-quiet"
            variant="ghost"
            size="md"
            type="button"
            disabled={!entry}
            onClick={onClear}
          >
            <Trash2 aria-hidden="true" size={15} />
            Clear entry
          </Button>
        </div>
      </form>
    </Card>
  );
}
