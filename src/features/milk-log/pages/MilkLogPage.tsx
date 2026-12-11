import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  CalendarCheck2,
  CalendarDays,
  ChartLine,
  CircleX,
  House,
  LayoutDashboard,
  Milk,
  ReceiptText,
  Settings2,
  Wallet,
} from "lucide-react";
import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupContent,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarInset,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
  AnimatedSidebarProvider,
} from "@/components/motion/animated-sidebar";
import { AppHeader } from "../components/AppHeader";
import { AppSkeleton } from "../components/AppSkeleton";
import { AuthPanel } from "../components/AuthPanel";
import { BillingCyclePanel } from "../components/BillingCyclePanel";
import { CalendarPanel } from "../components/CalendarPanel";
import { EntryEditor } from "../components/EntryEditor";
import { HouseholdBar } from "../components/HouseholdBar";
import { MonthlySummary } from "../components/MonthlySummary";
import { MonthlyAnalytics } from "../components/MonthlyAnalytics";
import { SettingsPanel } from "../components/SettingsPanel";
import { StatCard } from "../components/StatCard";
import { useThemePreference } from "../../../hooks/useThemePreference";
import { useAuthSession } from "../../../hooks/useAuthSession";
import { useMilkLog } from "../../../hooks/useMilkLog";
import { useToast } from "../../../hooks/useToast";
import {
  errorMessage,
  isoDate,
  litresLabel,
  money,
} from "../../../lib/formatters";
import { parseBackup } from "../../../lib/localDatabase";
import { createBackup, createCsv } from "../utils/exportData";
import {
  calculateCycleStats,
  calculateMonthlyStats,
} from "../utils/calculations";
import { calculateEntryAmount } from "../utils/pricing";
import type { DeliveryStatus, Settings } from "../../../types";

type Section = "overview" | "calendar" | "billing" | "analytics" | "settings";

const navigation: {
  id: Section;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "calendar", label: "Delivery calendar", icon: CalendarDays },
  { id: "billing", label: "Billing", icon: ReceiptText },
  { id: "analytics", label: "Analytics", icon: ChartLine },
  { id: "settings", label: "Settings & data", icon: Settings2 },
];

const sectionContent: Record<Section, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "A clear view of your household's deliveries and billing.",
  },
  calendar: {
    title: "Delivery calendar",
    subtitle: "Select a date to add or update a delivery.",
  },
  billing: {
    title: "Billing",
    subtitle: "Follow your current billing cycle and monthly total.",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Explore delivery and estimated billing trends by month.",
  },
  settings: {
    title: "Settings & data",
    subtitle: "Manage household preferences and keep your records safe.",
  },
};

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
  const { theme, toggleTheme } = useThemePreference(showToast);
  const {
    database,
    households,
    householdLoading,
    isLoading,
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
  const [section, setSection] = useState<Section>("overview");
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => isoDate(new Date()));
  const [draftStatus, setDraftStatus] = useState<DeliveryStatus>("delivered");
  const [draftQuantity, setDraftQuantity] = useState("1");
  const [draftRatePerLitre, setDraftRatePerLitre] = useState(
    String(settings.rate),
  );
  const [draftNote, setDraftNote] = useState("");

  const today = useMemo(() => isoDate(new Date()), []);
  const selectedEntry = entries[selectedDate];
  const monthStats = useMemo(
    () => calculateMonthlyStats(entries, month),
    [entries, month],
  );
  const cycleStats = useMemo(
    () => calculateCycleStats(entries, settings),
    [entries, settings],
  );
  const currentSection = sectionContent[section];

  useEffect(() => {
    setDraftStatus(selectedEntry?.status ?? "delivered");
    setDraftQuantity(String(selectedEntry?.qty ?? settings.defaultQty));
    setDraftRatePerLitre(
      String(selectedEntry?.ratePerLitre ?? settings.rate),
    );
    setDraftNote(selectedEntry?.note ?? "");
  }, [selectedEntry, settings.defaultQty, settings.rate]);

  function moveMonth(direction: -1 | 1) {
    const nextMonth = new Date(
      month.getFullYear(),
      month.getMonth() + direction,
      1,
    );
    setMonth(nextMonth);
    setSelectedDate(isoDate(nextMonth));
  }

  async function handleAddHousehold(name: string): Promise<boolean> {
    try {
      await addHousehold(name);
      showToast(`Household "${name}" created`);
      return true;
    } catch (error) {
      console.error("Could not create household:", error);
      showToast(`Unable to create household: ${errorMessage(error)}`);
      return false;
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
    const ratePerLitre = Number(draftRatePerLitre);
    if (
      draftStatus === "delivered" &&
      (!Number.isFinite(quantity) || quantity <= 0)
    ) {
      showToast("Enter a valid quantity.");
      return;
    }
    if (!Number.isFinite(ratePerLitre) || ratePerLitre < 0) {
      showToast("Enter a valid price per litre.");
      return;
    }
    const amount =
      draftStatus === "delivered"
        ? calculateEntryAmount(quantity, ratePerLitre)
        : 0;
    if (!Number.isFinite(amount)) {
      showToast("The entry amount is outside the supported range.");
      return;
    }

    try {
      await saveEntry(selectedDate, {
        status: draftStatus,
        qty: quantity,
        ratePerLitre,
        amount,
        note: draftNote.trim(),
      });
      showToast("Delivery saved and synced");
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
      new Blob([createCsv(entries)], {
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

  if (!ready || (user !== null && isLoading)) return <AppSkeleton />;

  if (!user) {
    return (
      <div className="app-shell auth-shell">
        <main className="auth-page">
          <AuthPanel
            message={message}
            theme={theme}
            onThemeToggle={toggleTheme}
            onSignIn={signIn}
            onSignUp={signUp}
          />
        </main>
      </div>
    );
  }

  const stats = [
    {
      label: "Milk delivered",
      value: litresLabel(monthStats.litres),
      accent: "green" as const,
      icon: <Milk aria-hidden="true" size={17} />,
    },
    {
      label: "Delivery days",
      value: String(monthStats.delivered),
      icon: <CalendarCheck2 aria-hidden="true" size={17} />,
    },
    {
      label: "Absent days",
      value: String(monthStats.absent),
      accent: "red" as const,
      icon: <CircleX aria-hidden="true" size={17} />,
    },
    {
      label: "Recorded amount",
      value: money(monthStats.bill),
      icon: <Wallet aria-hidden="true" size={17} />,
    },
  ];

  return (
    <AnimatedSidebarProvider
      className="app-shell"
      style={{ "--sidebar-width": "17rem", "--sidebar-width-icon": "4.5rem" }}
    >
      <AnimatedSidebar
        ariaLabel="MilkLog navigation"
        collapsible="icon"
        className="app-sidebar"
        panelClassName="sidebar-panel"
      >
        <AnimatedSidebarHeader className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-mark">
              <Milk aria-hidden="true" size={20} />
            </span>
            <span className="brand-name">MilkLog</span>
            <AnimatedSidebarClose className="sidebar-close">
              <span aria-hidden="true">×</span>
            </AnimatedSidebarClose>
          </div>
        </AnimatedSidebarHeader>
        <AnimatedSidebarContent className="sidebar-content">
          <AnimatedSidebarGroup>
            <AnimatedSidebarGroupLabel>YOUR HOUSEHOLD</AnimatedSidebarGroupLabel>
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                {navigation.map(({ id, label, icon: Icon }) => (
                  <AnimatedSidebarMenuItem key={id}>
                    <AnimatedSidebarMenuButton
                      className="app-nav-button"
                      icon={<Icon aria-hidden="true" size={17} />}
                      isActive={section === id}
                      onSelect={() => setSection(id)}
                    >
                      {label}
                    </AnimatedSidebarMenuButton>
                  </AnimatedSidebarMenuItem>
                ))}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        </AnimatedSidebarContent>
        <AnimatedSidebarFooter className="sidebar-footer">
          <HouseholdBar
            households={households}
            activeHouseholdId={activeHouseholdId}
            householdLoading={householdLoading}
            onHouseholdChange={changeHousehold}
            onAddHousehold={handleAddHousehold}
            onSignOut={() => void handleSignOut()}
          />
          <div className="sidebar-footnote">
            <House aria-hidden="true" size={13} />
            Shared household records
          </div>
        </AnimatedSidebarFooter>
      </AnimatedSidebar>
      <AnimatedSidebarInset className="main-content">
        <AppHeader
          title={currentSection.title}
          subtitle={currentSection.subtitle}
          month={month}
          rate={settings.rate}
          cloudStatus={cloudStatus}
          theme={theme}
          onThemeToggle={toggleTheme}
          showMonthNavigation={section !== "settings"}
          onPrevious={() => moveMonth(-1)}
          onNext={() => moveMonth(1)}
        />
        <main className="page-content">
          {section !== "settings" && (
            <section className="stats-grid" aria-label="Monthly statistics">
              {stats.map((stat) => (
                <StatCard key={stat.label} {...stat} />
              ))}
            </section>
          )}

          {section === "overview" && (
            <>
              <section className="content-grid overview-grid">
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
                    ratePerLitre={draftRatePerLitre}
                    defaultRate={settings.rate}
                    onDateChange={setSelectedDate}
                    onStatusChange={setDraftStatus}
                    onQuantityChange={setDraftQuantity}
                    onRatePerLitreChange={setDraftRatePerLitre}
                    onNoteChange={setDraftNote}
                    onSave={(event) => void handleSaveEntry(event)}
                    onClear={() => void handleClearEntry()}
                  />
                </div>
                <div className="content-column">
                  <MonthlySummary
                    litres={monthStats.litres}
                    bill={monthStats.bill}
                    pendingDays={monthStats.pending}
                  />
                  <div className="overview-note">
                    <span className="overview-note-icon">
                      <CalendarDays aria-hidden="true" size={18} />
                    </span>
                    <div>
                      <strong>Keep your month up to date</strong>
                      <p>
                        Unmarked dates stay open until you record a delivery or
                        mark an absence.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {section === "calendar" && (
            <section className="calendar-layout">
              <CalendarPanel
                month={month}
                today={today}
                selected={selectedDate}
                entries={entries}
                onSelect={setSelectedDate}
              />
              <EntryEditor
                selectedDate={selectedDate}
                entry={selectedEntry}
                status={draftStatus}
                quantity={draftQuantity}
                note={draftNote}
                defaultQuantity={settings.defaultQty}
                ratePerLitre={draftRatePerLitre}
                defaultRate={settings.rate}
                onDateChange={setSelectedDate}
                onStatusChange={setDraftStatus}
                onQuantityChange={setDraftQuantity}
                onRatePerLitreChange={setDraftRatePerLitre}
                onNoteChange={setDraftNote}
                onSave={(event) => void handleSaveEntry(event)}
                onClear={() => void handleClearEntry()}
              />
            </section>
          )}

          {section === "billing" && (
            <section className="content-grid billing-grid">
              <BillingCyclePanel
                startDay={settings.billingStartDay}
                stats={cycleStats}
              />
              <MonthlySummary
                litres={monthStats.litres}
                bill={monthStats.bill}
                pendingDays={monthStats.pending}
              />
            </section>
          )}

          {section === "analytics" && (
            <MonthlyAnalytics entries={entries} month={month} />
          )}

          {section === "settings" && (
            <section className="settings-layout">
              <SettingsPanel
                settings={settings}
                onSaveSettings={(next) => void handleSaveSettings(next)}
                onExport={exportCsv}
                onBackup={downloadBackup}
                onRestore={(event) => void handleRestoreBackup(event)}
              />
              <div className="settings-note">
                <span className="settings-note-icon">
                  <House aria-hidden="true" size={18} />
                </span>
                <div>
                  <strong>Made for shared homes</strong>
                  <p>
                    Everyone in your household sees the same delivery history
                    and billing settings.
                  </p>
                </div>
              </div>
            </section>
          )}

          <footer className="app-footer">
            MilkLog <span>·</span> A shared record for your household
          </footer>
        </main>
      </AnimatedSidebarInset>
      {toast && (
        <div className="toast-message" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </AnimatedSidebarProvider>
  );
}
