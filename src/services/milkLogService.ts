import { supabase } from "../lib/supabase";
import {
  type DeliveryEntry,
  type Entries,
  type Household,
  type Settings,
} from "../types";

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
): Promise<HouseholdSnapshot> {
  const [entriesResponse, settingsResponse] = await Promise.all([
    supabase
      .from("milk_entries")
      .select("delivery_date,status,quantity,note")
      .eq("household_id", householdId),
    supabase
      .from("milk_settings")
      .select("rate,default_quantity,billing_start_day")
      .eq("household_id", householdId)
      .maybeSingle(),
  ]);
  if (entriesResponse.error) throw entriesResponse.error;
  if (settingsResponse.error) throw settingsResponse.error;

  const entries: Entries = {};
  for (const row of entriesResponse.data ?? []) {
    entries[row.delivery_date] = {
      status: row.status,
      qty: Number(row.quantity) || 0,
      note: row.note || "",
    };
  }

  const row = settingsResponse.data;
  return {
    entries,
    settings: row
      ? {
          rate: Number(row.rate),
          defaultQty: Number(row.default_quantity),
          billingStartDay: Number(row.billing_start_day) || 1,
        }
      : null,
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
      rate: settings.rate,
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
      status: entry.status,
      quantity: entry.status === "delivered" ? entry.qty : 0,
      note: entry.note,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "household_id,delivery_date" },
  );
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
