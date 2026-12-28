import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import { Card } from "@/components/motion/card";
import { formatDay, money } from "../../../lib/formatters";
import { MILK_TYPES, MILK_TYPE_META, rateForMilkType, type DeliveryEntry, type MilkType, type Settings } from "../../../types";
import { calculateEntryAmount } from "../utils/pricing";
type DraftLine = { milkType: MilkType; qty: string; rate: string; note: string };
type Props = { selectedDate: string; entries: DeliveryEntry[]; settings: Settings; onDateChange: (date:string)=>void; onSave:(entries:DeliveryEntry[])=>void; onClear:()=>void };
const inputClass = "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground";
export function EntryEditor({selectedDate,entries,settings,onDateChange,onSave,onClear}:Props){
 const hasAbsent=entries.some(e=>e.status==="absent");
 const [absent,setAbsent]=useState(hasAbsent);
 const [lines,setLines]=useState<DraftLine[]>([]);
 useEffect(()=>{setAbsent(entries.some(e=>e.status==="absent"));const existing=entries.filter(e=>e.status==="delivered").map(e=>({milkType:e.milkType,qty:String(e.qty),rate:String(e.ratePerLitre),note:e.note}));setLines(existing.length?existing:[{milkType:"buffalo",qty:String(settings.defaultQty),rate:String(settings.buffaloRate),note:""}]);},[entries,selectedDate,settings.defaultQty,settings.buffaloRate]);
 const total=useMemo(()=>lines.reduce((sum,line)=>{const q=Number(line.qty),r=Number(line.rate);return sum+(q>0&&r>=0&&Number.isFinite(q)&&Number.isFinite(r)?calculateEntryAmount(q,r):0);},0),[lines]);
 const used=lines.map(x=>x.milkType);
 function addLine(){const next=MILK_TYPES.find(t=>!used.includes(t));if(next)setLines(current=>[...current,{milkType:next,qty:String(settings.defaultQty),rate:String(rateForMilkType(settings,next)),note:""}]);}
 function update(index:number,patch:Partial<DraftLine>){setLines(current=>current.map((line,i)=>i===index?{...line,...patch}:line));}
 function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(absent){onSave([{milkType:"buffalo",status:"absent",qty:0,ratePerLitre:settings.buffaloRate,amount:0,note:""}]);return;}if(!lines.length){onSave([]);return;}const next:DeliveryEntry[]=[];for(const line of lines){const qty=Number(line.qty),rate=Number(line.rate);if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(rate)||rate<0)return;next.push({milkType:line.milkType,status:"delivered",qty,ratePerLitre:rate,amount:calculateEntryAmount(qty,rate),note:line.note.trim()});}onSave(next);}
 const saved=entries.length>0;
 return <Card className="panel entry-panel" role="region" aria-labelledby="entry-title">
  <div className="panel-heading"><div><span className="eyebrow">DAILY LOG</span><h2 id="entry-title">{selectedDate?formatDay(selectedDate,{day:"numeric",month:"short",year:"numeric"}):"Daily entry"}</h2></div><span className={`entry-badge${saved?" is-saved":""}`}><span className="entry-badge-dot"/>{saved?"Saved":"Not recorded"}</span></div>
  <form className="entry-form" onSubmit={submit}>
   <label className="field block text-xs font-medium text-muted-foreground">Delivery date<input className={`${inputClass} mt-2`} type="date" required value={selectedDate} onChange={e=>onDateChange(e.target.value)}/></label>
   <fieldset className="field status-field"><legend>Delivery status</legend><div className="status-switch"><Button className={!absent?"active delivered-active":""} variant="outline" size="sm" type="button" aria-pressed={!absent} onClick={()=>setAbsent(false)}>Delivered</Button><Button className={absent?"active absent-active":""} variant="outline" size="sm" type="button" aria-pressed={absent} onClick={()=>setAbsent(true)}>× Absent</Button></div></fieldset>
   {!absent&&<div className="space-y-3">{lines.map((line,index)=><div key={line.milkType} className="rounded-xl border border-border p-3 space-y-3"><div className="flex items-center justify-between"><strong className="text-sm">{MILK_TYPE_META[line.milkType].emoji} {MILK_TYPE_META[line.milkType].label} milk</strong><button type="button" className="text-muted-foreground hover:text-destructive" aria-label={`Remove ${line.milkType} milk`} onClick={()=>setLines(current=>current.filter((_,i)=>i!==index))}><X size={17}/></button></div><div className="grid grid-cols-2 gap-3"><label className="text-xs text-muted-foreground">Quantity (L)<input className={`${inputClass} mt-1`} type="number" min="0.01" max="99" step="0.01" required value={line.qty} onChange={e=>update(index,{qty:e.target.value})}/></label><label className="text-xs text-muted-foreground">Rate (₹/L)<input className={`${inputClass} mt-1`} type="number" min="0" step="0.01" required value={line.rate} onChange={e=>update(index,{rate:e.target.value})}/></label></div><label className="block text-xs text-muted-foreground">Note (optional)<input className={`${inputClass} mt-1`} maxLength={120} value={line.note} placeholder="e.g. Extra milk" onChange={e=>update(index,{note:e.target.value})}/></label><div className="text-right text-sm">Amount: <strong>{money(calculateEntryAmount(Math.max(0,Number(line.qty)||0),Math.max(0,Number(line.rate)||0)))}</strong></div></div>)}
   <Button className="button button-outline w-full" variant="outline" size="sm" type="button" disabled={lines.length===MILK_TYPES.length} onClick={addLine}><Plus size={15}/> Add milk type</Button>
   {!lines.length&&<p className="helper-text">Add the milk type delivered on this date. You can record Cow, Buffalo and Goat milk separately.</p>}
   <div className="entry-amount-preview" aria-live="polite"><span>Daily total</span><strong>{money(total)}</strong></div></div>}
   <div className="form-actions"><Button className="button-primary" type="submit"><Save size={16}/> Save entry</Button><Button className="button button-quiet" variant="ghost" size="md" type="button" disabled={!saved} onClick={onClear}><Trash2 size={15}/> Clear day</Button></div>
  </form>
 </Card>;
}
