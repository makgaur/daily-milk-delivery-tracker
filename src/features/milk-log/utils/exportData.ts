import type { Entries, LocalDatabase, Settings } from "../../../types";

export function createCsv(entries: Entries, settings: Settings): string {
  const rows = [
    ["Date", "Status", "Quantity (L)", "Note", "Amount (INR)"],
    ...Object.keys(entries)
      .sort()
      .map((date) => {
        const entry = entries[date];
        return [
          date,
          entry.status,
          entry.qty,
          entry.note,
          entry.status === "delivered" ? entry.qty * settings.rate : 0,
        ];
      }),
  ];

  return rows
    .map((row) =>
      row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");
}

export function createBackup(database: LocalDatabase): string {
  return JSON.stringify(
    { entries: database.entries, ...database.settings },
    null,
    2,
  );
}
