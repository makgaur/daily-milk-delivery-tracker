import { DEFAULT_SETTINGS, MILK_TYPES, type DeliveryEntry, type Entries, type LocalDatabase, type MilkType, type Settings } from "../types";
import { calculateEntryAmount } from "../features/milk-log/utils/pricing";
const STORAGE_KEY = "milklog-v1";
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function parseSettings(value: Record<string, unknown>): Settings {
  const n = (key: string, fallback: number) => { const v = Number(value[key]); return Number.isFinite(v) && v >= 0 ? v : fallback; };
  const buffaloRate = n("buffaloRate", n("rate", DEFAULT_SETTINGS.buffaloRate));
  return { rate: buffaloRate, buffaloRate, cowRate: n("cowRate", DEFAULT_SETTINGS.cowRate), goatRate: n("goatRate", DEFAULT_SETTINGS.goatRate), defaultQty: Number.isFinite(Number(value.defaultQty)) && Number(value.defaultQty) > 0 ? Number(value.defaultQty) : DEFAULT_SETTINGS.defaultQty, billingStartDay: Number.isFinite(Number(value.billingStartDay)) && Number(value.billingStartDay) >= 1 && Number(value.billingStartDay) <= 28 ? Number(value.billingStartDay) : 1 };
}
function parseOne(raw: unknown, milkType: MilkType, defaultRate: number): DeliveryEntry {
  if (!isRecord(raw)) throw new Error("Invalid delivery entry.");
  const status = raw.status;
  const qty = Number(raw.qty);
  const ratePerLitre = raw.ratePerLitre == null ? defaultRate : Number(raw.ratePerLitre);
  const amount = status !== "delivered" ? 0 : raw.amount == null ? calculateEntryAmount(qty, ratePerLitre) : Number(raw.amount);
  if ((status !== "delivered" && status !== "absent") || !Number.isFinite(qty) || qty < 0 || !Number.isFinite(ratePerLitre) || ratePerLitre < 0 || !Number.isFinite(amount) || amount < 0) throw new Error("Invalid delivery values.");
  return { milkType, status, qty, ratePerLitre, amount, note: typeof raw.note === "string" ? raw.note : "" };
}
function parseEntries(value: unknown, settings: Settings): Entries {
  if (!isRecord(value)) throw new Error("Backup entries must be an object.");
  const entries: Entries = {};
  for (const [date, raw] of Object.entries(value)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Invalid entry for ${date}.`);
    // Old backups stored a single object per date. Migrate it as Buffalo.
    const rows = Array.isArray(raw) ? raw : [raw];
    entries[date] = rows.map((item) => {
      const type = isRecord(item) && MILK_TYPES.includes(item.milkType as MilkType) ? item.milkType as MilkType : "buffalo";
      const fallback = settings[`${type}Rate` as "cowRate" | "buffaloRate" | "goatRate"];
      return parseOne(item, type, fallback);
    });
  }
  return entries;
}
export function readLocalDatabase(): LocalDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { entries: {}, settings: DEFAULT_SETTINGS };
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved)) throw new Error("Saved data is not an object.");
    const settings = parseSettings(isRecord(saved.settings) ? saved.settings : saved);
    return { entries: saved.entries ? parseEntries(saved.entries, settings) : {}, settings };
  } catch (error) { console.error("Could not read saved MilkLog data:", error); return { entries: {}, settings: DEFAULT_SETTINGS }; }
}
export function writeLocalDatabase(database: LocalDatabase): void { localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries: database.entries, ...database.settings })); }
export function parseBackup(value: unknown): LocalDatabase {
  if (!isRecord(value)) throw new Error("Invalid backup file.");
  const settings = parseSettings(isRecord(value.settings) ? value.settings : value);
  return { entries: parseEntries(value.entries, settings), settings };
}
