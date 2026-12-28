import { supabase } from "../lib/supabase";
import {
  DEFAULT_SETTINGS,
  type DeliveryEntry,
  type Entries,
  type Household,
  type Settings,
  type MilkType,
} from "../types";
import { calculateEntryAmount } from "../features/milk-log/utils/pricing";

const householdRequests = new Map<string, Promise<Household[]>>();

export type HouseholdSnapshot = {
  entries: Entries;
  settings: Settings | null;
};

async function loadHouseholds(userId: string): Promise<Household[]> {
  const { data, error } = await supabase
    .from("household_members")
    .select("household_id, role, households(id, name, owner_user_id)")
    .eq("user_id", userId);

  if (error) throw error;

  const members = (data ?? []) as Array<{
    households: Household | Household[] | null;
  }>;
  let households = members.flatMap((member) => {
    if (!member.households) return [];
    return Array.isArray(member.households)
      ? member.households
      : [member.households];
  });

  if (households.length === 0) {
    const house = await createHousehold("Home", userId);
    households = [house];
  }

  return households;
}

export function fetchHouseholds(userId: string): Promise<Household[]> {
  const existing = householdRequests.get(userId);
  if (existing) return existing;

  const request = loadHouseholds(userId);
  householdRequests.set(userId, request);
  const clearRequest = () => {
    if (householdRequests.get(userId) === request) {
      householdRequests.delete(userId);
    }
  };
  void request.then(clearRequest, clearRequest);
  return request;
}

export async function createHousehold(
  name: string,
  userId: string,
): Promise<Household> {
  const { data: house, error: houseError } = await supabase
    .from("households")
    .insert({ name, owner_user_id: userId })
    .select("id, name, owner_user_id")
    .single();
  if (houseError) throw houseError;

  const { error: memberError } = await supabase
    .from("household_members")
    .insert({
      household_id: house.id,
      user_id: userId,
      role: "owner",
    });
  if (memberError) throw memberError;
  return house;
}

export async function fetchHouseholdSnapshot(
  householdId: string,
  fallbackRate = DEFAULT_SETTINGS.rate,
): Promise<HouseholdSnapshot> {
  const [entriesResponse, settingsResponse] = await Promise.all([
    supabase
      .from("milk_entries")
      .select("delivery_date,milk_type,status,quantity,note,rate_per_litre,amount")
      .eq("household_id", householdId),
    supabase
      .from("milk_settings")
      .select("rate,cow_rate,buffalo_rate,goat_rate,default_quantity,billing_start_day")
      .eq("household_id", householdId)
      .maybeSingle(),
  ]);
  if (entriesResponse.error) throw entriesResponse.error;
  if (settingsResponse.error) throw settingsResponse.error;

  const row = settingsResponse.data;
  const configuredRate = row?.buffalo_rate != null ? Number(row.buffalo_rate) : row?.rate != null ? Number(row.rate) : fallbackRate;
  const settings: Settings = row ? {
    rate: Number.isFinite(configuredRate) && configuredRate >= 0 ? configuredRate : fallbackRate,
    buffaloRate: Number.isFinite(Number(row.buffalo_rate ?? row.rate)) ? Number(row.buffalo_rate ?? row.rate) : fallbackRate,
    cowRate: Number.isFinite(Number(row.cow_rate)) ? Number(row.cow_rate) : DEFAULT_SETTINGS.cowRate,
    goatRate: Number.isFinite(Number(row.goat_rate)) ? Number(row.goat_rate) : DEFAULT_SETTINGS.goatRate,
    defaultQty: Number(row.default_quantity) || 1,
    billingStartDay: Number(row.billing_start_day) || 1,
  } : DEFAULT_SETTINGS;
  const entries: Entries = {};
  for (const record of entriesResponse.data ?? []) {
    const milkType = (["cow", "buffalo", "goat"].includes(record.milk_type) ? record.milk_type : "buffalo") as MilkType;
    const qty = Number(record.quantity) || 0;
    const storedRate = Number(record.rate_per_litre);
    const ratePerLitre = record.rate_per_litre !== null && Number.isFinite(storedRate) && storedRate >= 0 ? storedRate : settings[`${milkType}Rate` as "cowRate" | "buffaloRate" | "goatRate"];
    const storedAmount = Number(record.amount);
    const amount = record.status !== "delivered" ? 0 : record.amount !== null && Number.isFinite(storedAmount) && storedAmount >= 0 ? storedAmount : calculateEntryAmount(qty, ratePerLitre);
    (entries[record.delivery_date] ??= []).push({ milkType, status: record.status, qty, ratePerLitre, amount, note: record.note || "" });
  }

  return {
    entries,
    settings: row ? settings : null,
  };
}

export async function saveSettings(
  settings: Settings,
  userId: string,
  householdId: string,
): Promise<void> {
  const { error } = await supabase.from("milk_settings").upsert(
    {
      household_id: householdId,
      user_id: userId,
      rate: settings.buffaloRate,
      cow_rate: settings.cowRate,
      buffalo_rate: settings.buffaloRate,
      goat_rate: settings.goatRate,
      default_quantity: settings.defaultQty,
      billing_start_day: settings.billingStartDay,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "household_id" },
  );
  if (error) throw error;
}

export async function saveEntry(
  date: string,
  entry: DeliveryEntry,
  userId: string,
  householdId: string,
): Promise<void> {
  const { error } = await supabase.from("milk_entries").upsert(
    {
      household_id: householdId,
      user_id: userId,
      delivery_date: date,
      milk_type: entry.milkType,
      status: entry.status,
      quantity: entry.status === "delivered" ? entry.qty : 0,
      rate_per_litre: entry.ratePerLitre,
      amount: entry.amount,
      note: entry.note,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "household_id,delivery_date,milk_type" },
  );
  if (error) throw error;
}

export async function saveEntries(
  date: string,
  entries: DeliveryEntry[],
  userId: string,
  householdId: string,
): Promise<void> {
  const keepTypes = entries.map((entry) => entry.milkType);
  let removeQuery = supabase.from("milk_entries").delete().eq("household_id", householdId).eq("delivery_date", date);
  if (keepTypes.length) removeQuery = removeQuery.not("milk_type", "in", `(${keepTypes.join(",")})`);
  const { error: removeError } = await removeQuery;
  if (removeError) throw removeError;
  if (!entries.length) return;
  const rows = entries.map((entry) => ({
    household_id: householdId, user_id: userId, delivery_date: date,
    milk_type: entry.milkType, status: entry.status,
    quantity: entry.status === "delivered" ? entry.qty : 0,
    rate_per_litre: entry.ratePerLitre, amount: entry.amount,
    note: entry.note, updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from("milk_entries").upsert(rows, { onConflict: "household_id,delivery_date,milk_type" });
  if (error) throw error;
}

export async function deleteEntry(
  date: string,
  householdId: string,
): Promise<void> {
  const { error } = await supabase
    .from("milk_entries")
    .delete()
    .eq("household_id", householdId)
    .eq("delivery_date", date);
  if (error) throw error;
}

export function subscribeToHousehold(
  householdId: string,
  onChange: () => void,
  onError: () => void,
): () => void {
  const channel = supabase
    .channel(`milklog-${householdId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "milk_entries",
        filter: `household_id=eq.${householdId}`,
      },
      onChange,
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "milk_settings",
        filter: `household_id=eq.${householdId}`,
      },
      onChange,
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR") onError();
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
