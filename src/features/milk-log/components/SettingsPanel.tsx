import { useEffect, useState, type ChangeEvent } from "react";
import { Archive, Download, FileSpreadsheet, Settings2 } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import { Card } from "@/components/motion/card";
import { Input } from "@/components/motion/input";
import type { Settings } from "../../../types";

type SettingsPanelProps = {
  settings: Settings;
  onSaveSettings: (settings: Settings) => void;
  onExport: () => void;
  onBackup: () => void;
  onRestore: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function SettingsPanel({
  settings,
  onSaveSettings,
  onExport,
  onBackup,
  onRestore,
}: SettingsPanelProps) {
  const [cowRate, setCowRate] = useState(String(settings.cowRate));
  const [buffaloRate, setBuffaloRate] = useState(String(settings.buffaloRate));
  const [goatRate, setGoatRate] = useState(String(settings.goatRate));
  const [defaultQty, setDefaultQty] = useState(String(settings.defaultQty));
  const [billingStartDay, setBillingStartDay] = useState(
    String(settings.billingStartDay),
  );

  useEffect(() => {
    setCowRate(String(settings.cowRate));
    setBuffaloRate(String(settings.buffaloRate));
    setGoatRate(String(settings.goatRate));
    setDefaultQty(String(settings.defaultQty));
    setBillingStartDay(String(settings.billingStartDay));
  }, [settings]);

  function commitSettings() {
    const nextCowRate = Number(cowRate);
    const nextBuffaloRate = Number(buffaloRate);
    const nextGoatRate = Number(goatRate);
    const nextDefaultQty = Number(defaultQty);
    const nextStartDay = Math.min(
      28,
      Math.max(1, Math.round(Number(billingStartDay) || 1)),
    );
    const nextSettings = {
      rate: Number.isFinite(nextBuffaloRate) ? Math.max(0, nextBuffaloRate) : settings.buffaloRate,
      cowRate: Number.isFinite(nextCowRate) ? Math.max(0, nextCowRate) : settings.cowRate,
      buffaloRate: Number.isFinite(nextBuffaloRate) ? Math.max(0, nextBuffaloRate) : settings.buffaloRate,
      goatRate: Number.isFinite(nextGoatRate) ? Math.max(0, nextGoatRate) : settings.goatRate,
      defaultQty:
        Number.isFinite(nextDefaultQty) && nextDefaultQty > 0
          ? nextDefaultQty
          : settings.defaultQty,
      billingStartDay: nextStartDay,
    };

    setCowRate(String(nextSettings.cowRate));
    setBuffaloRate(String(nextSettings.buffaloRate));
    setGoatRate(String(nextSettings.goatRate));
    setDefaultQty(String(nextSettings.defaultQty));
    setBillingStartDay(String(nextSettings.billingStartDay));
    if (
      nextSettings.cowRate !== settings.cowRate ||
      nextSettings.buffaloRate !== settings.buffaloRate ||
      nextSettings.goatRate !== settings.goatRate ||
      nextSettings.defaultQty !== settings.defaultQty ||
      nextSettings.billingStartDay !== settings.billingStartDay
    ) {
      onSaveSettings(nextSettings);
    }
  }

  return (
    <Card
      className="panel settings-panel"
      role="region"
      aria-labelledby="settings-title"
    >
      <div className="panel-heading">
        <div>
          <span className="eyebrow">HOUSEHOLD PREFERENCES</span>
          <h2 id="settings-title">Settings & data</h2>
        </div>
        <span className="settings-icon" aria-hidden="true">
          <Settings2 size={17} />
        </span>
      </div>
      <div className="settings-grid">
        <Input label="🐄 Cow milk price (₹ / litre)" type="number" min="0" step="0.01" value={cowRate} classNames={settingInputClasses} onChange={setCowRate} onBlur={commitSettings} />
        <Input label="🐃 Buffalo milk price (₹ / litre)" type="number" min="0" step="0.01" value={buffaloRate} classNames={settingInputClasses} onChange={setBuffaloRate} onBlur={commitSettings} />
        <Input label="🐐 Goat milk price (₹ / litre)" type="number" min="0" step="0.01" value={goatRate} classNames={settingInputClasses} onChange={setGoatRate} onBlur={commitSettings} />
        <Input
          label="Usual daily quantity (L)"
          type="number"
          min="0.01"
          step="0.01"
          value={defaultQty}
          classNames={settingInputClasses}
          onChange={setDefaultQty}
          onBlur={commitSettings}
        />
        <Input
          label="Billing cycle starts on"
          type="number"
          min="1"
          max="28"
          step="1"
          value={billingStartDay}
          classNames={settingInputClasses}
          onChange={setBillingStartDay}
          onBlur={commitSettings}
        />
      </div>
      <div className="data-actions">
        <Button
          className="button button-outline"
          variant="outline"
          size="sm"
          type="button"
          onClick={onExport}
        >
          <FileSpreadsheet aria-hidden="true" size={15} />
          Export CSV
        </Button>
        <Button
          className="button button-outline"
          variant="outline"
          size="sm"
          type="button"
          onClick={onBackup}
        >
          <Download aria-hidden="true" size={15} />
          Download backup
        </Button>
        <label className="button button-outline file-button">
          <Archive aria-hidden="true" size={15} />
          Restore backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={onRestore}
          />
        </label>
      </div>
      <p className="helper-text">
        Each milk type has its own default rate. Saved deliveries keep their
        original rates and amounts. Download a backup periodically; household
        records sync through Supabase.
      </p>
    </Card>
  );
}

const settingInputClasses = {
  label: "px-0 text-xs font-medium text-muted-foreground",
  field: "h-11 rounded-xl border-border bg-background",
  input: "text-sm",
};
