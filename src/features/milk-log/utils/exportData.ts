import type { Entries, LocalDatabase } from "../../../types";
export function createCsv(entries: Entries): string {
 const rows=[ ["Date","Milk Type","Status","Quantity (L)","Rate per litre (INR)","Amount (INR)","Note"], ...Object.keys(entries).sort().flatMap(date=>(entries[date]??[]).map(entry=>[date,entry.milkType,entry.status,entry.qty,entry.ratePerLitre,entry.amount,entry.note])) ];
 return rows.map(row=>row.map(value=>`"${String(value??"").replace(/"/g,'""')}"`).join(",")).join("\n");
}
export function createBackup(database: LocalDatabase): string { return JSON.stringify({entries:database.entries,settings:database.settings},null,2); }
