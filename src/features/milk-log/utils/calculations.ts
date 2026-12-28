import { getCycleBounds } from "../../../lib/billing";
import type { BillingCycleStats, DeliveryStatus, Entries, Settings } from "../../../types";
export type MonthlyAnalyticsDay = { date: string; day: number; status: DeliveryStatus | "unmarked"; litres: number; cumulativeBill: number };
export type MonthlyAnalytics = { days: MonthlyAnalyticsDay[]; statuses: { delivered: number; absent: number; unmarked: number } };
export type MonthlyBillTotal = { key: string; litres: number; bill: number };
export type MonthlyStats = { litres: number; absent: number; delivered: number; pending: number; bill: number };
const delivered = (rows: Entries[string] = []) => rows.filter((e) => e.status === "delivered");
const litresOf = (rows: Entries[string] = []) => delivered(rows).reduce((n, e) => n + (Number(e.qty) || 0), 0);
const billOf = (rows: Entries[string] = []) => delivered(rows).reduce((n, e) => n + (Number(e.amount) || 0), 0);
export function calculateMonthlyStats(entries: Entries, month: Date): MonthlyStats {
 const prefix = `${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}-`;
 const rows = Object.entries(entries).filter(([date]) => date.startsWith(prefix));
 let litres=0, absent=0, deliveredDays=0, bill=0;
 for (const [,dayRows] of rows) { if (dayRows.some(e=>e.status==="delivered")) { deliveredDays++; litres+=litresOf(dayRows); bill+=billOf(dayRows); } else if(dayRows.some(e=>e.status==="absent")) absent++; }
 const days = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 return {litres, absent, delivered:deliveredDays, pending:days-rows.length, bill};
}
export function calculateMonthlyAnalytics(entries: Entries, month: Date): MonthlyAnalytics {
 const year=month.getFullYear(), mi=month.getMonth(), count=new Date(year,mi+1,0).getDate();
 const statuses={delivered:0,absent:0,unmarked:0}; let cumulativeBill=0;
 const days=Array.from({length:count},(_,i)=>{ const day=i+1, date=`${year}-${String(mi+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`, rows=entries[date]??[]; const status:MonthlyAnalyticsDay["status"]=rows.some(e=>e.status==="delivered")?"delivered":rows.some(e=>e.status==="absent")?"absent":"unmarked"; const litres=status==="delivered"?litresOf(rows):0; statuses[status]++; cumulativeBill+=status==="delivered"?billOf(rows):0; return {date,day,status,litres,cumulativeBill}; });
 return {days,statuses};
}
export function calculateMonthlyBillTrend(entries: Entries,endMonth: Date): MonthlyBillTotal[] {
 const months=Array.from({length:12},(_,i)=>{const d=new Date(endMonth.getFullYear(),endMonth.getMonth()-11+i,1);return {key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`,litres:0,bill:0};}); const map=new Map(months.map(m=>[m.key,m]));
 for(const [date,rows] of Object.entries(entries)){const m=map.get(date.slice(0,7));if(m){m.litres+=litresOf(rows);m.bill+=billOf(rows);}}
 return months;
}
export function calculateCycleStats(entries: Entries,settings: Settings,today=new Date()): BillingCycleStats {
 const bounds=getCycleBounds(today,settings.billingStartDay);let litres=0,bill=0,days=0;
 for(const [date,rows] of Object.entries(entries)){if(date>=bounds.start&&date<=bounds.end&&rows.some(e=>e.status==="delivered")){litres+=litresOf(rows);bill+=billOf(rows);days++;}}
 return {...bounds,litres,bill,days};
}
