import {
  DEFAULT_SETTINGS,
  type Entries,
  type LocalDatabase,
  type Settings,
} from "../types";

const STORAGE_KEY = "milklog-v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEntries(value: unknown): Entries {
  if (!isRecord(value)) throw new Error("Backup entries must be an object.");

  const entries: Entries = {};
  for (const [date, rawEntry] of Object.entries(value)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRecord(rawEntry)) {
      throw new Error(`Invalid entry for ${date}.`);
    }

    const status = rawEntry.status;
    const qty = Number(rawEntry.qty);
    if (
      (status !== "delivered" && status !== "absent") ||
      !Number.isFinite(qty) ||
      qty < 0
    ) {
      throw new Error(`Invalid entry for ${date}.`);
    }

    entries[date] = {
      status,
      qty,
      note: typeof rawEntry.note === "string" ? rawEntry.note : "",
    };
  }
  return entries;
}

function parseSettings(value: Record<string, unknown>): Settings {
  const rate = Number(value.rate);
  const defaultQty = Number(value.defaultQty);
  const billingStartDay = Number(value.billingStartDay);

  return {
    rate: Number.isFinite(rate) && rate >= 0 ? rate : DEFAULT_SETTINGS.rate,
    defaultQty:
      Number.isFinite(defaultQty) && defaultQty > 0
        ? defaultQty
        : DEFAULT_SETTINGS.defaultQty,
    billingStartDay:
      Number.isFinite(billingStartDay) &&
      billingStartDay >= 1 &&
      billingStartDay <= 28
        ? billingStartDay
        : DEFAULT_SETTINGS.billingStartDay,
  };
}

export function readLocalDatabase(): LocalDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { entries: {}, settings: DEFAULT_SETTINGS };

    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved)) throw new Error("Saved data is not an object.");
    const values = isRecord(saved.settings) ? saved.settings : saved;

    return {
      entries: saved.entries ? parseEntries(saved.entries) : {},
      settings: parseSettings(values),
    };
  } catch (error) {
    console.error("Could not read saved MilkLog data:", error);
    return { entries: {}, settings: DEFAULT_SETTINGS };
  }
}

export function writeLocalDatabase(database: LocalDatabase): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ entries: database.entries, ...database.settings }),
  );
}

export function parseBackup(value: unknown): LocalDatabase {
  if (!isRecord(value)) throw new Error("Invalid backup file.");
  const settings = isRecord(value.settings) ? value.settings : value;
  return {
    entries: parseEntries(value.entries),
    settings: parseSettings(settings),
  };
}
