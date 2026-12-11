export type DeliveryStatus = "delivered" | "absent";

export type DeliveryEntry = {
  status: DeliveryStatus;
  qty: number;
  ratePerLitre: number;
  amount: number;
  note: string;
};

export type Entries = Record<string, DeliveryEntry>;

export type Settings = {
  rate: number;
  defaultQty: number;
  billingStartDay: number;
};

export type Household = {
  id: string;
  name: string;
  owner_user_id: string;
};

export type LocalDatabase = {
  entries: Entries;
  settings: Settings;
};

export type BillingCycleStats = {
  start: string;
  end: string;
  litres: number;
  days: number;
  bill: number;
};

export const DEFAULT_SETTINGS: Settings = {
  rate: 85,
  defaultQty: 1,
  billingStartDay: 1,
};
