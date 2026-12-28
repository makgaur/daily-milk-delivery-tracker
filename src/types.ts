export type DeliveryStatus = "delivered" | "absent";
export type MilkType = "cow" | "buffalo" | "goat";
export const MILK_TYPES: MilkType[] = ["cow", "buffalo", "goat"];
export const MILK_TYPE_META: Record<MilkType, { label: string; emoji: string }> = {
  cow: { label: "Cow", emoji: "🐄" },
  buffalo: { label: "Buffalo", emoji: "🐃" },
  goat: { label: "Goat", emoji: "🐐" },
};
export type DeliveryEntry = {
  milkType: MilkType;
  status: DeliveryStatus;
  qty: number;
  ratePerLitre: number;
  amount: number;
  note: string;
};
export type Entries = Record<string, DeliveryEntry[]>;
export type Settings = {
  /** Legacy/default rate retained as the Buffalo rate for older backups. */
  rate: number;
  cowRate: number;
  buffaloRate: number;
  goatRate: number;
  defaultQty: number;
  billingStartDay: number;
};
export type Household = { id: string; name: string; owner_user_id: string };
export type LocalDatabase = { entries: Entries; settings: Settings };
export type BillingCycleStats = { start: string; end: string; litres: number; days: number; bill: number };
export const DEFAULT_SETTINGS: Settings = {
  rate: 85, cowRate: 85, buffaloRate: 85, goatRate: 85,
  defaultQty: 1, billingStartDay: 1,
};
export function rateForMilkType(settings: Settings, milkType: MilkType): number {
  return settings[`${milkType}Rate` as "cowRate" | "buffaloRate" | "goatRate"];
}
