import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { errorMessage } from "../lib/formatters";
import {
  readLocalDatabase,
  writeLocalDatabase,
} from "../lib/localDatabase";
import {
  createHousehold,
  deleteEntry,
  fetchHouseholdSnapshot,
  fetchHouseholds,
  saveEntries as saveCloudEntries,
  saveSettings as saveCloudSettings,
  subscribeToHousehold,
} from "../services/milkLogService";
import {
  DEFAULT_SETTINGS,
  type DeliveryEntry,
  type Household,
  type LocalDatabase,
  type Settings,
} from "../types";

const ACTIVE_HOUSEHOLD_KEY = "milklog-active-household-";

export function useMilkLog(
  user: User | null,
  showToast: (message: string) => void,
) {
  const [database, setDatabase] = useState<LocalDatabase>(readLocalDatabase);
  const [households, setHouseholds] = useState<Household[]>([]);
  const [householdOwnerId, setHouseholdOwnerId] = useState<string | null>(null);
  const [activeHouseholdId, setActiveHouseholdId] = useState<string | null>(
    null,
  );
  const [householdLoading, setHouseholdLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [cloudStatus, setCloudStatus] = useState("Sign in to sync");
  const databaseRef = useRef(database);
  databaseRef.current = database;

  useEffect(() => {
    try {
      writeLocalDatabase(database);
    } catch (error) {
      console.error("Could not save MilkLog data locally:", error);
      showToast(`Local save failed: ${errorMessage(error)}`);
    }
  }, [database, showToast]);

  useEffect(() => {
    if (!user) {
      setHouseholds([]);
      setHouseholdOwnerId(null);
      setActiveHouseholdId(null);
      setHouseholdLoading(false);
      setRecordsLoading(false);
      setCloudStatus("Sign in to sync");
      return;
    }

    let current = true;
    setHouseholdLoading(true);
    setRecordsLoading(true);
    setCloudStatus("Loading households…");
    void fetchHouseholds(user.id)
      .then((loadedHouseholds) => {
        if (!current) return;
        const storageKey = `${ACTIVE_HOUSEHOLD_KEY}${user.id}`;
        const savedId = localStorage.getItem(storageKey);
        const activeId = loadedHouseholds.some((house) => house.id === savedId)
          ? savedId
          : loadedHouseholds[0]?.id ?? null;

        setHouseholds(loadedHouseholds);
        setHouseholdOwnerId(user.id);
        setActiveHouseholdId(activeId);
        if (activeId) localStorage.setItem(storageKey, activeId);
        else setRecordsLoading(false);
        setCloudStatus("Households ready · syncing records…");
      })
      .catch((error: unknown) => {
        console.error("Could not load households:", error);
        if (current) {
          setHouseholdOwnerId(user.id);
          setRecordsLoading(false);
          setCloudStatus("Household setup failed");
          showToast(`Cloud error: ${errorMessage(error)}`);
        }
      })
      .finally(() => {
        if (current) setHouseholdLoading(false);
      });

    return () => {
      current = false;
    };
  }, [showToast, user]);

  useEffect(() => {
    if (!user || !activeHouseholdId || householdOwnerId !== user.id) return;

    let current = true;
    const householdId = activeHouseholdId;
    const userId = user.id;
    const userEmail = user.email ?? "";
    setRecordsLoading(true);

    async function syncHousehold() {
      setCloudStatus("Syncing household records…");
      const snapshot = await fetchHouseholdSnapshot(
        householdId,
        databaseRef.current.settings.buffaloRate,
      );
      if (!current) return;

      const nextSettings = snapshot.settings ?? databaseRef.current.settings;
      setDatabase({ entries: snapshot.entries, settings: nextSettings });
      if (!snapshot.settings) {
        await saveCloudSettings(nextSettings, userId, householdId);
      }
      if (current) {
        setRecordsLoading(false);
        setCloudStatus(`☁ Synced · ${userEmail}`);
      }
    }

    function handleSyncError(error: unknown, context: string) {
      console.error(`${context}:`, error);
      if (current) {
        setRecordsLoading(false);
        setCloudStatus("Cloud sync failed");
        showToast(`Cloud error: ${errorMessage(error)}`);
      }
    }

    void syncHousehold().catch((error: unknown) =>
      handleSyncError(error, "Could not sync household records"),
    );
    const unsubscribe = subscribeToHousehold(
      householdId,
      () => {
        if (current) {
          void syncHousehold().catch((error: unknown) =>
            handleSyncError(error, "Realtime household sync failed"),
          );
        }
      },
      () => {
        console.error("Supabase realtime subscription failed.");
        if (current) setCloudStatus("Realtime connection failed");
      },
    );

    return () => {
      current = false;
      unsubscribe();
    };
  }, [activeHouseholdId, householdOwnerId, showToast, user]);

  async function addHousehold(name: string) {
    if (!user) throw new Error("Sign in before creating a household.");
    setCloudStatus("Creating household…");
    try {
      const house = await createHousehold(name.trim(), user.id);
      setHouseholds((current) => [...current, house]);
      setDatabase({ entries: {}, settings: DEFAULT_SETTINGS });
      setRecordsLoading(true);
      setActiveHouseholdId(house.id);
      localStorage.setItem(`${ACTIVE_HOUSEHOLD_KEY}${user.id}`, house.id);
      setCloudStatus(`Household created · ${house.name}`);
    } catch (error) {
      setCloudStatus("Household creation failed");
      throw error;
    }
  }

  function changeHousehold(nextId: string) {
    if (!user || !nextId || nextId === activeHouseholdId) return;
    setDatabase({ entries: {}, settings: DEFAULT_SETTINGS });
    setRecordsLoading(true);
    setActiveHouseholdId(nextId);
    try {
      localStorage.setItem(`${ACTIVE_HOUSEHOLD_KEY}${user.id}`, nextId);
    } catch (error) {
      console.error("Could not remember the selected household:", error);
      showToast(`Could not save household selection: ${errorMessage(error)}`);
    }
  }

  async function saveEntry(date: string, entries: DeliveryEntry[]) {
    if (!user || !activeHouseholdId) {
      throw new Error("Select a household before saving.");
    }
    setDatabase((current) => ({
      ...current,
      entries: { ...current.entries, [date]: entries },
    }));
    setCloudStatus("Saving…");
    try {
      await saveCloudEntries(date, entries, user.id, activeHouseholdId);
      setCloudStatus(`☁ Synced · ${user.email ?? ""}`);
    } catch (error) {
      setCloudStatus("Sync failed · save again to retry");
      throw error;
    }
  }

  async function clearEntry(date: string) {
    if (!user || !activeHouseholdId) return;
    await deleteEntry(date, activeHouseholdId);
    setDatabase((current) => {
      const nextEntries = { ...current.entries };
      delete nextEntries[date];
      return { ...current, entries: nextEntries };
    });
    setCloudStatus(`☁ Synced · ${user.email ?? ""}`);
  }

  async function saveSettings(nextSettings: Settings) {
    setDatabase((current) => ({ ...current, settings: nextSettings }));
    if (!user || !activeHouseholdId) return;
    try {
      await saveCloudSettings(nextSettings, user.id, activeHouseholdId);
      setCloudStatus(`☁ Synced · ${user.email ?? ""}`);
    } catch (error) {
      setCloudStatus("Settings sync failed");
      throw error;
    }
  }

  async function restoreDatabase(nextDatabase: LocalDatabase) {
    if (!user || !activeHouseholdId) {
      throw new Error("Sign in and select a household before restoring.");
    }

    for (const [date, entries] of Object.entries(nextDatabase.entries)) {
      await saveCloudEntries(date, entries, user.id, activeHouseholdId);
    }
    await saveCloudSettings(
      nextDatabase.settings,
      user.id,
      activeHouseholdId,
    );
    setDatabase(nextDatabase);
    setCloudStatus(`☁ Synced · ${user.email ?? ""}`);
  }

  return {
    database,
    households,
    householdLoading,
    isLoading:
      user !== null &&
      (householdOwnerId !== user.id || householdLoading || recordsLoading),
    activeHouseholdId,
    cloudStatus,
    addHousehold,
    changeHousehold,
    saveEntry,
    clearEntry,
    saveSettings,
    restoreDatabase,
  };
}
