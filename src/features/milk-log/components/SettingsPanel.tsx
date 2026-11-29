import { useEffect, useState, type ChangeEvent } from "react";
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
  const [rate, setRate] = useState(String(settings.rate));
  const [defaultQty, setDefaultQty] = useState(String(settings.defaultQty));
  const [billingStartDay, setBillingStartDay] = useState(
    String(settings.billingStartDay),
  );

  useEffect(() => {
    setRate(String(settings.rate));
    setDefaultQty(String(settings.defaultQty));
    setBillingStartDay(String(settings.billingStartDay));
  }, [settings]);

  function commitSettings() {
    const nextRate = Number(rate);
    const nextDefaultQty = Number(defaultQty);
    const nextStartDay = Math.min(
      28,
      Math.max(1, Math.round(Number(billingStartDay) || 1)),
    );
    const nextSettings = {
      rate: Number.isFinite(nextRate) ? Math.max(0, nextRate) : settings.rate,
      defaultQty:
        Number.isFinite(nextDefaultQty) && nextDefaultQty > 0
          ? nextDefaultQty
          : settings.defaultQty,
      billingStartDay: nextStartDay,
    };

    setRate(String(nextSettings.rate));
    setDefaultQty(String(nextSettings.defaultQty));
    setBillingStartDay(String(nextSettings.billingStartDay));
    if (
      nextSettings.rate !== settings.rate ||
      nextSettings.defaultQty !== settings.defaultQty ||
      nextSettings.billingStartDay !== settings.billingStartDay
    ) {
      onSaveSettings(nextSettings);
    }
  }

  return (
    <section className="panel settings-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">MAKE IT YOURS</span>
          <h2>Settings & data</h2>
        </div>
        <span className="settings-icon" aria-hidden="true">
          ⚙
        </span>
      </div>
      <div className="settings-grid">
        <label className="field">
          <span>Milk price (₹ / litre)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
            onBlur={commitSettings}
          />
        </label>
        <label className="field">
          <span>Usual daily quantity (L)</span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={defaultQty}
            onChange={(event) => setDefaultQty(event.target.value)}
            onBlur={commitSettings}
          />
        </label>
        <label className="field">
          <span>Billing cycle starts on</span>
          <input
            type="number"
            min="1"
            max="28"
            step="1"
            value={billingStartDay}
            onChange={(event) => setBillingStartDay(event.target.value)}
            onBlur={commitSettings}
          />
        </label>
      </div>
      <div className="data-actions">
        <button className="button button-outline" type="button" onClick={onExport}>
          Export CSV
        </button>
        <button className="button button-outline" type="button" onClick={onBackup}>
          Download backup
        </button>
        <label className="button button-outline file-button">
          Restore backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={onRestore}
          />
        </label>
      </div>
      <p className="helper-text">
        Download a backup periodically. Your household records sync through
        Supabase.
      </p>
    </section>
  );
}
