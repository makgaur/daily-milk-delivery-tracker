import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AuthPanel } from "../components/AuthPanel";
import { AppHeader } from "../components/AppHeader";
import { BillingCyclePanel } from "../components/BillingCyclePanel";
import { CalendarPanel } from "../components/CalendarPanel";
import { EntryEditor } from "../components/EntryEditor";
import { HouseholdBar } from "../components/HouseholdBar";
import { MonthlySummary } from "../components/MonthlySummary";
import { SettingsPanel } from "../components/SettingsPanel";
import { StatCard } from "../components/StatCard";
import { useAuthSession } from "../../../hooks/useAuthSession";
import { useMilkLog } from "../../../hooks/useMilkLog";
import { useToast } from "../../../hooks/useToast";
import { errorMessage, isoDate, litresLabel, money } from "../../../lib/formatters";
import { parseBackup } from "../../../lib/localDatabase";
import { createBackup, createCsv } from "../utils/exportData";
import {
  calculateCycleStats,
  calculateMonthlyStats,
} from "../utils/calculations";
import type { DeliveryStatus, Settings } from "../../../types";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MilkLogPage() {
  const { user, ready, message, signIn, signUp, signOut } = useAuthSession();
  const { toast, showToast } = useToast();
  const {
    database,
    households,
    householdLoading,
    activeHouseholdId,
    cloudStatus,
    addHousehold,
    changeHousehold,
    saveEntry,
    clearEntry,
    saveSettings,
    restoreDatabase,
  } = useMilkLog(user, showToast);
  const { entries, settings } = database;
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => isoDate(new Date()));
  const [draftStatus, setDraftStatus] = useState<DeliveryStatus>("delivered");
  const [draftQuantity, setDraftQuantity] = useState("1");
  const [draftNote, setDraftNote] = useState("");

  const today = useMemo(() => isoDate(new Date()), []);
  const selectedEntry = entries[selectedDate];
  const monthStats = useMemo(
    () => calculateMonthlyStats(entries, month, settings.rate),
    [entries, month, settings.rate],
  );
  const cycleStats = useMemo(
    () => calculateCycleStats(entries, settings),
    [entries, settings],
  );

  useEffect(() => {
    setDraftStatus(selectedEntry?.status ?? "delivered");
    setDraftQuantity(String(selectedEntry?.qty ?? settings.defaultQty));
    setDraftNote(selectedEntry?.note ?? "");
  }, [selectedEntry, settings.defaultQty]);

  function moveMonth(direction: -1 | 1) {
    const nextMonth = new Date(
      month.getFullYear(),
      month.getMonth() + direction,
      1,
    );
    setMonth(nextMonth);
    setSelectedDate(isoDate(nextMonth));
  }

  async function handleAddHousehold() {
    const name = window.prompt("Enter household name:");
    if (!name?.trim()) return;
    try {
      await addHousehold(name);
    } catch (error) {
      console.error("Could not create household:", error);
      showToast(`Unable to create household: ${errorMessage(error)}`);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      console.error("Could not sign out:", error);
      showToast(`Sign out failed: ${errorMessage(error)}`);
    }
  }

  async function handleSaveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = draftStatus === "delivered" ? Number(draftQuantity) : 0;
    if (
      draftStatus === "delivered" &&
      (!Number.isFinite(quantity) || quantity <= 0)
    ) {
      showToast("Enter a valid quantity.");
      return;
    }

    try {
      await saveEntry(selectedDate, {
        status: draftStatus,
        qty: quantity,
        note: draftNote.trim(),
      });
      showToast("Saved and synced");
    } catch (error) {
      console.error("Could not save delivery entry:", error);
      showToast(`Cloud save failed: ${errorMessage(error)}`);
    }
  }

  async function handleClearEntry() {
    try {
      await clearEntry(selectedDate);
      showToast("Entry cleared");
    } catch (error) {
      console.error("Could not clear delivery entry:", error);
      showToast(`Could not clear entry: ${errorMessage(error)}`);
    }
  }

  async function handleSaveSettings(nextSettings: Settings) {
    try {
      await saveSettings(nextSettings);
    } catch (error) {
      console.error("Could not save household settings:", error);
      showToast(`Settings sync failed: ${errorMessage(error)}`);
    }
  }

  function exportCsv() {
    download(
      new Blob([createCsv(entries, settings)], {
        type: "text/csv;charset=utf-8",
      }),
      "milklog-records.csv",
    );
  }

  function downloadBackup() {
    download(
      new Blob([createBackup(database)], { type: "application/json" }),
      "milklog-backup.json",
    );
  }

  async function handleRestoreBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const restored = parseBackup(JSON.parse(await file.text()));
      await restoreDatabase(restored);
      showToast("Backup restored and synced");
    } catch (error) {
      console.error("Could not restore backup:", error);
      showToast(`Restore failed: ${errorMessage(error)}`);
    } finally {
      event.target.value = "";
    }
  }

  if (!ready) {
    return (
      <div className="loading-screen" role="status">
        <div className="loading-mark">🥛</div>
        <p>Getting MilkLog ready…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AppHeader
        month={month}
        rate={settings.rate}
        onPrevious={() => moveMonth(-1)}
        onNext={() => moveMonth(1)}
      />
      {user ? (
        <main className="page-content">
          <HouseholdBar
            households={households}
            activeHouseholdId={activeHouseholdId}
            householdLoading={householdLoading}
            cloudStatus={cloudStatus}
            onHouseholdChange={changeHousehold}
            onAddHousehold={() => void handleAddHousehold()}
            onSignOut={() => void handleSignOut()}
          />

          <section className="stats-grid" aria-label="Monthly statistics">
            <StatCard
              label="Total delivered"
              value={litresLabel(monthStats.litres)}
              accent="green"
            />
            <StatCard
              label="Absent days"
              value={String(monthStats.absent)}
              accent="red"
            />
            <StatCard label="Delivery days" value={String(monthStats.delivered)} />
            <StatCard
              label="Estimated monthly bill"
              value={money(monthStats.bill)}
            />
          </section>

          <section className="content-grid">
            <div className="content-column">
              <BillingCyclePanel
                startDay={settings.billingStartDay}
                stats={cycleStats}
              />
              <EntryEditor
                selectedDate={selectedDate}
                entry={selectedEntry}
                status={draftStatus}
                quantity={draftQuantity}
                note={draftNote}
                defaultQuantity={settings.defaultQty}
                onDateChange={setSelectedDate}
                onStatusChange={setDraftStatus}
                onQuantityChange={setDraftQuantity}
                onNoteChange={setDraftNote}
                onSave={(event) => void handleSaveEntry(event)}
                onClear={() => void handleClearEntry()}
              />
            </div>

            <div className="content-column">
              <MonthlySummary
                litres={monthStats.litres}
                rate={settings.rate}
                bill={monthStats.bill}
                pendingDays={monthStats.pending}
              />
              <SettingsPanel
                settings={settings}
                onSaveSettings={(next) => void handleSaveSettings(next)}
                onExport={exportCsv}
                onBackup={downloadBackup}
                onRestore={(event) => void handleRestoreBackup(event)}
              />
            </div>
          </section>

          <CalendarPanel
            month={month}
            today={today}
            selected={selectedDate}
            entries={entries}
            onSelect={setSelectedDate}
          />
          <footer className="app-footer">
            MilkLog <span>·</span> A shared record for your household
          </footer>
        </main>
      ) : (
        <main className="page-content auth-page">
          <AuthPanel message={message} onSignIn={signIn} onSignUp={signUp} />
        </main>
      )}
      {toast && (
        <div className="toast-message" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
