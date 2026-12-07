"use client";

/**
 * OM-OS · Operations Manager Command Center (Phase 1 prototype)
 *
 * Single-file React component: Tailwind CSS + lucide-react + recharts.
 * Drop into a Next.js App Router page:  app/(om)/command-center/page.tsx
 *   import CommandCenter from "@/components/CommandCenter";
 *   export default function Page() { return <CommandCenter />; }
 *
 * Data below is SAMPLE data shaped like the Prisma models (Carrier, Truck, Driver,
 * Load, Stop, HosSnapshot, PmPlan). In production replace SAMPLE_* with tRPC
 * queries; the calc helpers mirror src/lib/kpi.ts exactly.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, AlertTriangle, ArrowRight, Building2, Calculator, CheckCircle2, ChevronRight,
  Clock, DollarSign, FileCheck2, Fuel, Gauge, Pause, Play, Route, Search, ShieldAlert,
  ShieldCheck, Timer, Truck, Users, Wrench, X, XCircle,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// ---------------------------------------------------------------------------
// Types (subset of Prisma models)
// ---------------------------------------------------------------------------

type Light = "GREEN" | "YELLOW" | "RED";
type Status = "BOOKED" | "DISPATCHED" | "AT_PICKUP" | "IN_TRANSIT" | "AT_DELIVERY" | "POD_UPLOADED" | "FACTORED";
type Equip = "DRY_VAN" | "REEFER" | "FLATBED";

interface Carrier { id: string; name: string; mc: string; dot: string; feePct: number; csa: Record<string, number | null> }
interface TruckRow {
  id: string; carrierId: string; unit: string; driver: string; equip: Equip;
  docs: { type: string; expiresInDays: number | null }[];
  oosWorkOrder: boolean; dvirDefect: boolean; milesToPm: number; restricted: string[];
  hos: { drive: number; shift: number; cycle: number }; // minutes left at sim start
  costs: { truckPmt: number; trailerPmt: number; insurance: number; eld: number; mpg: number; payCpm: number };
}
interface LoadRow {
  id: string; carrierId: string; truckId: string; dispatcher: string; broker: string; brokerCredit: number;
  origin: string; dest: string; destState: string; status: Status; gross: number; loaded: number; deadhead: number;
  weight: number; apptOffsetMin: number; arrivedOffsetMin?: number; delivered?: boolean; check?: GateResult;
}
interface GateResult { result: "PASS" | "WARN" | "BLOCK"; reasons: { severity: "WARN" | "BLOCK"; message: string }[] }

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

const CARRIERS: Carrier[] = [
  { id: "c1", name: "Blue Ridge Freight LLC", mc: "MC 1184520", dot: "3561208", feePct: 5, csa: { HOS_COMPLIANCE: 71, UNSAFE_DRIVING: 48, VEHICLE_MAINTENANCE: 52 } },
  { id: "c2", name: "Prairie Line Transport", mc: "MC 1290457", dot: "3712094", feePct: 6, csa: { HOS_COMPLIANCE: 34, UNSAFE_DRIVING: 22, VEHICLE_MAINTENANCE: 61 } },
  { id: "c3", name: "Lone Oak Carriers Inc", mc: "MC 1047733", dot: "3390561", feePct: 5, csa: { HOS_COMPLIANCE: 18, UNSAFE_DRIVING: null, VEHICLE_MAINTENANCE: 79 } },
  { id: "c4", name: "Great Lakes Haulers", mc: "MC 1352290", dot: "3820417", feePct: 4.5, csa: { HOS_COMPLIANCE: 12, UNSAFE_DRIVING: 9, VEHICLE_MAINTENANCE: 30 } },
];
const CSA_THRESHOLDS: Record<string, number> = { HOS_COMPLIANCE: 65, UNSAFE_DRIVING: 65, VEHICLE_MAINTENANCE: 80 };

const baseCosts = { truckPmt: 550, trailerPmt: 200, insurance: 450, eld: 45, mpg: 6.8, payCpm: 0.65 };
const TRUCKS: TruckRow[] = [
  { id: "t1", carrierId: "c1", unit: "101", driver: "Rustam Aliev", equip: "DRY_VAN", docs: [{ type: "Annual DOT", expiresInDays: 140 }, { type: "Medical card", expiresInDays: 210 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 6400, restricted: [], hos: { drive: 540, shift: 600, cycle: 2900 }, costs: baseCosts },
  { id: "t2", carrierId: "c1", unit: "104", driver: "Mike Doran", equip: "DRY_VAN", docs: [{ type: "Annual DOT", expiresInDays: 18 }, { type: "Medical card", expiresInDays: 95 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 1450, restricted: ["CA"], hos: { drive: 210, shift: 260, cycle: 1100 }, costs: { ...baseCosts, mpg: 6.4 } },
  { id: "t3", carrierId: "c1", unit: "117", driver: "Jasur Karimov", equip: "REEFER", docs: [{ type: "Annual DOT", expiresInDays: 200 }, { type: "Medical card", expiresInDays: 60 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 8200, restricted: [], hos: { drive: 660, shift: 840, cycle: 3600 }, costs: { ...baseCosts, insurance: 520, mpg: 6.1 } },
  { id: "t4", carrierId: "c2", unit: "22", driver: "Dale Whitfield", equip: "FLATBED", docs: [{ type: "Annual DOT", expiresInDays: -12 }, { type: "Medical card", expiresInDays: 300 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 3900, restricted: [], hos: { drive: 600, shift: 700, cycle: 3000 }, costs: { ...baseCosts, payCpm: 0.7 } },
  { id: "t5", carrierId: "c2", unit: "31", driver: "Akmal Tursunov", equip: "DRY_VAN", docs: [{ type: "Annual DOT", expiresInDays: 90 }, { type: "Medical card", expiresInDays: 150 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 5100, restricted: [], hos: { drive: 95, shift: 120, cycle: 900 }, costs: baseCosts },
  { id: "t6", carrierId: "c2", unit: "38", driver: "Carlos Reyes", equip: "REEFER", docs: [{ type: "Annual DOT", expiresInDays: 75 }, { type: "Medical card", expiresInDays: 25 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 700, restricted: [], hos: { drive: 480, shift: 560, cycle: 2400 }, costs: { ...baseCosts, insurance: 520, mpg: 6.0 } },
  { id: "t7", carrierId: "c3", unit: "7", driver: "Bekzod Nurmatov", equip: "DRY_VAN", docs: [{ type: "Annual DOT", expiresInDays: 170 }, { type: "Medical card", expiresInDays: 400 }], oosWorkOrder: true, dvirDefect: true, milesToPm: 2600, restricted: [], hos: { drive: 660, shift: 840, cycle: 4200 }, costs: baseCosts },
  { id: "t8", carrierId: "c3", unit: "9", driver: "Tom Hollis", equip: "FLATBED", docs: [{ type: "Annual DOT", expiresInDays: 230 }, { type: "Medical card", expiresInDays: 120 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 4700, restricted: ["CA"], hos: { drive: 400, shift: 450, cycle: 2000 }, costs: { ...baseCosts, payCpm: 0.7 } },
  { id: "t9", carrierId: "c4", unit: "501", driver: "Sardor Ismoilov", equip: "DRY_VAN", docs: [{ type: "Annual DOT", expiresInDays: 300 }, { type: "Medical card", expiresInDays: 280 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 9100, restricted: [], hos: { drive: 600, shift: 720, cycle: 3500 }, costs: baseCosts },
  { id: "t10", carrierId: "c4", unit: "506", driver: "Kevin Marsh", equip: "REEFER", docs: [{ type: "Annual DOT", expiresInDays: 45 }, { type: "Medical card", expiresInDays: 14 }], oosWorkOrder: false, dvirDefect: false, milesToPm: 3300, restricted: [], hos: { drive: 300, shift: 380, cycle: 1700 }, costs: { ...baseCosts, insurance: 520, mpg: 6.2 } },
];

const LOADS0: LoadRow[] = [
  { id: "OM-24081", carrierId: "c1", truckId: "t1", dispatcher: "Aziz", broker: "TQL", brokerCredit: 96, origin: "Dallas, TX", dest: "Atlanta, GA", destState: "GA", status: "IN_TRANSIT", gross: 2650, loaded: 781, deadhead: 42, weight: 38000, apptOffsetMin: 520 },
  { id: "OM-24082", carrierId: "c1", truckId: "t2", dispatcher: "Aziz", broker: "Coyote", brokerCredit: 92, origin: "Memphis, TN", dest: "Ontario, CA", destState: "CA", status: "BOOKED", gross: 5200, loaded: 1795, deadhead: 60, weight: 41000, apptOffsetMin: 300 },
  { id: "OM-24083", carrierId: "c1", truckId: "t3", dispatcher: "Laylo", broker: "CH Robinson", brokerCredit: 98, origin: "Salinas, CA", dest: "Chicago, IL", destState: "IL", status: "AT_PICKUP", gross: 6100, loaded: 2090, deadhead: 25, weight: 39500, apptOffsetMin: -40, arrivedOffsetMin: -150 },
  { id: "OM-24084", carrierId: "c2", truckId: "t4", dispatcher: "Laylo", broker: "Arrive", brokerCredit: 88, origin: "Houston, TX", dest: "Tulsa, OK", destState: "OK", status: "BOOKED", gross: 1450, loaded: 495, deadhead: 80, weight: 44000, apptOffsetMin: 240 },
  { id: "OM-24085", carrierId: "c2", truckId: "t5", dispatcher: "Doniyor", broker: "Echo", brokerCredit: 90, origin: "Columbus, OH", dest: "Charlotte, NC", destState: "NC", status: "DISPATCHED", gross: 1900, loaded: 440, deadhead: 110, weight: 36000, apptOffsetMin: 180 },
  { id: "OM-24086", carrierId: "c2", truckId: "t6", dispatcher: "Doniyor", broker: "Uber Freight", brokerCredit: 84, origin: "Nogales, AZ", dest: "Denver, CO", destState: "CO", status: "AT_DELIVERY", gross: 3300, loaded: 820, deadhead: 35, weight: 42000, apptOffsetMin: -200, arrivedOffsetMin: -215 },
  { id: "OM-24087", carrierId: "c3", truckId: "t8", dispatcher: "Aziz", broker: "Landstar", brokerCredit: 95, origin: "Birmingham, AL", dest: "Nashville, TN", destState: "TN", status: "POD_UPLOADED", gross: 1250, loaded: 192, deadhead: 15, weight: 46000, apptOffsetMin: -900, delivered: true },
  { id: "OM-24088", carrierId: "c3", truckId: "t7", dispatcher: "Madina", broker: "RXO", brokerCredit: 91, origin: "Indianapolis, IN", dest: "Newark, NJ", destState: "NJ", status: "BOOKED", gross: 2600, loaded: 715, deadhead: 20, weight: 30000, apptOffsetMin: 360 },
  { id: "OM-24089", carrierId: "c4", truckId: "t9", dispatcher: "Madina", broker: "TQL", brokerCredit: 96, origin: "Laredo, TX", dest: "Joliet, IL", destState: "IL", status: "FACTORED", gross: 3850, loaded: 1290, deadhead: 55, weight: 40000, apptOffsetMin: -2600, delivered: true },
  { id: "OM-24090", carrierId: "c4", truckId: "t10", dispatcher: "Madina", broker: "Werner Logistics", brokerCredit: 93, origin: "Fresno, CA", dest: "Phoenix, AZ", destState: "AZ", status: "IN_TRANSIT", gross: 1980, loaded: 588, deadhead: 70, weight: 43000, apptOffsetMin: 260 },
  { id: "OM-24091", carrierId: "c1", truckId: "t1", dispatcher: "Aziz", broker: "Coyote", brokerCredit: 92, origin: "Atlanta, GA", dest: "Jacksonville, FL", destState: "FL", status: "FACTORED", gross: 1150, loaded: 346, deadhead: 60, weight: 35000, apptOffsetMin: -4000, delivered: true },
  { id: "OM-24092", carrierId: "c2", truckId: "t5", dispatcher: "Doniyor", broker: "Echo", brokerCredit: 90, origin: "Chicago, IL", dest: "Columbus, OH", destState: "OH", status: "POD_UPLOADED", gross: 1300, loaded: 357, deadhead: 90, weight: 32000, apptOffsetMin: -1500, delivered: true },
  { id: "OM-24093", carrierId: "c4", truckId: "t9", dispatcher: "Madina", broker: "CH Robinson", brokerCredit: 98, origin: "Joliet, IL", dest: "Laredo, TX", destState: "TX", status: "FACTORED", gross: 3100, loaded: 1290, deadhead: 40, weight: 38000, apptOffsetMin: -6500, delivered: true },
];

const WEEKLY_GROSS = [
  { wk: "Oct 19", gross: 58200 }, { wk: "Oct 26", gross: 61450 }, { wk: "Nov 2", gross: 57800 }, { wk: "Nov 9", gross: 64900 },
  { wk: "Nov 16", gross: 66200 }, { wk: "Nov 23", gross: 59100 }, { wk: "Nov 30", gross: 68750 }, { wk: "Dec 7", gross: 71300 },
];
const DISPATCHER_TARGETS = { grossPerTruck: 7000, deadhead: 10 };
const DISPATCHER_STATS: Record<string, { otd: number; preBooked: number; overrides: number }> = {
  Aziz: { otd: 96, preBooked: 72, overrides: 0 }, Laylo: { otd: 91, preBooked: 64, overrides: 1 },
  Doniyor: { otd: 88, preBooked: 41, overrides: 0 }, Madina: { otd: 98, preBooked: 80, overrides: 0 },
};

const FLOW: Status[] = ["BOOKED", "DISPATCHED", "AT_PICKUP", "IN_TRANSIT", "AT_DELIVERY", "POD_UPLOADED", "FACTORED"];
const LABEL: Record<Status, string> = {
  BOOKED: "Booked", DISPATCHED: "Dispatched", AT_PICKUP: "At pickup", IN_TRANSIT: "In transit",
  AT_DELIVERY: "At delivery", POD_UPLOADED: "POD uploaded", FACTORED: "Factored",
};
const FREE_TIME = 120;
const DETENTION_RATE = 50;

// ---------------------------------------------------------------------------
// Calc helpers (mirror src/lib/kpi.ts)
// ---------------------------------------------------------------------------

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100 || 0;
const div = (a: number, b: number) => (b === 0 || !Number.isFinite(b) ? 0 : a / b);
const usd = (n: number, d = 0) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: d, minimumFractionDigits: d });
const hm = (min: number) => `${Math.floor(Math.max(0, min) / 60)}h ${String(Math.max(0, Math.round(min)) % 60).padStart(2, "0")}m`;

function truckLight(t: TruckRow): { light: Light; reasons: string[] } {
  const red: string[] = [], yellow: string[] = [];
  for (const d of t.docs) {
    if (d.expiresInDays === null) red.push(`${d.type} missing`);
    else if (d.expiresInDays < 0) red.push(`${d.type} expired ${-d.expiresInDays}d ago`);
    else if (d.expiresInDays <= 30) yellow.push(`${d.type} expires in ${d.expiresInDays}d`);
  }
  if (t.oosWorkOrder) red.push("Open out-of-service work order");
  if (t.dvirDefect) red.push("DVIR defect not corrected");
  if (t.milesToPm < 0) red.push(`PM overdue ${-t.milesToPm} mi`);
  else if (t.milesToPm <= 2000) yellow.push(`PM due in ${t.milesToPm.toLocaleString()} mi`);
  return red.length ? { light: "RED", reasons: [...red, ...yellow] } : yellow.length ? { light: "YELLOW", reasons: yellow } : { light: "GREEN", reasons: [] };
}

function runGate(l: LoadRow, t: TruckRow, hos: TruckRow["hos"], c: Carrier): GateResult {
  const reasons: GateResult["reasons"] = [];
  const tripDrive = ((l.loaded + l.deadhead) / 50) * 60;
  const tripOnDuty = tripDrive + 120;
  const toPickup = (l.deadhead / 50) * 60;
  const tl = truckLight(t);
  if (tl.light === "RED") reasons.push({ severity: "BLOCK", message: `Truck ${t.unit} is RED: ${tl.reasons[0]}` });
  if (hos.cycle < tripOnDuty) reasons.push({ severity: "BLOCK", message: `Trip needs ~${hm(tripOnDuty)} on-duty; 70h cycle has ${hm(hos.cycle)}` });
  if (Math.min(hos.drive, hos.shift) < toPickup) reasons.push({ severity: "WARN", message: `Can't reach pickup on today's clock (${hm(Math.min(hos.drive, hos.shift))} left)` });
  if (l.weight > 45000) reasons.push({ severity: "BLOCK", message: `${l.weight.toLocaleString()} lb exceeds 45,000 lb legal payload` });
  const afterTrip = t.milesToPm - l.loaded - l.deadhead;
  if (afterTrip < 0) reasons.push({ severity: "BLOCK", message: `PM due in ${t.milesToPm.toLocaleString()} mi but trip is ${(l.loaded + l.deadhead).toLocaleString()} mi; route via a service center` });
  else if (t.milesToPm <= 2000) reasons.push({ severity: "WARN", message: `PM due in ${t.milesToPm.toLocaleString()} mi; prefer lanes with service centers` });
  if (t.restricted.includes(l.destState)) reasons.push({ severity: "BLOCK", message: `Truck ${t.unit} is not compliant for ${l.destState} (CARB)` });
  for (const [k, v] of Object.entries(c.csa)) {
    const th = CSA_THRESHOLDS[k];
    if (v != null && th != null && v >= th) reasons.push({ severity: "WARN", message: `Carrier ${k.replace("_", " ").toLowerCase()} BASIC ${v}% (threshold ${th}%)` });
  }
  if (l.brokerCredit < 85) reasons.push({ severity: "WARN", message: `Broker credit score ${l.brokerCredit}` });
  return { result: reasons.some((r) => r.severity === "BLOCK") ? "BLOCK" : reasons.length ? "WARN" : "PASS", reasons };
}

interface CalcIn {
  gross: number; loaded: number; deadhead: number; fuel: number; mpg: number; payCpm: number;
  maintCpm: number; truckPmt: number; trailerPmt: number; insurance: number; eld: number; other: number;
  dispatchPct: number; factoringPct: number;
}
function economics(i: CalcIn) {
  const miles = i.loaded + i.deadhead;
  const fuelCpm = div(i.fuel, i.mpg);
  const fuel = fuelCpm * miles, maint = i.maintCpm * miles, driver = i.payCpm * miles;
  const dispatch = (i.dispatchPct / 100) * i.gross, factoring = (i.factoringPct / 100) * i.gross;
  const fixed = i.truckPmt + i.trailerPmt + i.insurance + i.eld + i.other;
  const total = fuel + maint + driver + dispatch + factoring + fixed;
  const net = i.gross - total;
  const p = (i.dispatchPct + i.factoringPct) / 100;
  const beGross = div(fixed + (fuelCpm + i.maintCpm + i.payCpm) * miles, 1 - p);
  return {
    miles, fuelCpm: r2(fuelCpm), rpm: r2(div(i.gross, miles)), rpmLoaded: r2(div(i.gross, i.loaded)),
    deadheadPct: r2(div(i.deadhead, miles) * 100), cpm: r2(div(total, miles)), net: r2(net),
    margin: r2(div(net, i.gross) * 100), or: r2(div(total, i.gross) * 100), beRpm: r2(div(beGross, miles)),
    parts: [
      { k: "Driver pay", v: driver, c: "#141414" }, { k: "Fuel", v: fuel, c: "#e8412c" }, { k: "Fixed", v: fixed, c: "#8a8178" },
      { k: "Maintenance", v: maint, c: "#e0a100" }, { k: "Dispatch fee", v: dispatch, c: "#2f7d4f" }, { k: "Factoring", v: factoring, c: "#5b6ee1" },
    ],
  };
}

// ---------------------------------------------------------------------------
// Small UI pieces
// ---------------------------------------------------------------------------

const LIGHT_CLS: Record<Light, string> = {
  GREEN: "bg-[#e3f1e8] text-[#1f6b3f] ring-[#bfe0cb]",
  YELLOW: "bg-[#fff3d1] text-[#8a6100] ring-[#f2dc9a]",
  RED: "bg-[#e8412c] text-white ring-[#e8412c]",
};
function LightPill({ light }: { light: Light }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${LIGHT_CLS[light]}`}>{light === "RED" ? "Red · OOS" : light === "YELLOW" ? "Yellow" : "Green"}</span>;
}

function Kpi({ icon: Icon, label, value, sub, tone = "ink" }: { icon: typeof Truck; label: string; value: string; sub: string; tone?: "ink" | "red" | "green" | "amber" }) {
  const toneCls = { ink: "text-[#141414]", red: "text-[#e8412c]", green: "text-[#1f6b3f]", amber: "text-[#b07d00]" }[tone];
  return (
    <div className="rounded-2xl border border-[#eadfd3] bg-white p-4">
      <div className="flex items-center gap-2 text-[13px] text-[#6b6259]"><Icon className="h-4 w-4" aria-hidden />{label}</div>
      <div className={`mt-2 text-[28px] font-extrabold leading-none tracking-tight tabular-nums ${toneCls}`}>{value}</div>
      <div className="mt-2 text-[13px] text-[#6b6259]">{sub}</div>
    </div>
  );
}

function Field({ label, value, onChange, step = 1, prefix, suffix }: { label: string; value: number; onChange: (v: number) => void; step?: number; prefix?: string; suffix?: string }) {
  const id = `f-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <label htmlFor={id} className="block">
      <span className="text-[13px] text-[#6b6259]">{label}</span>
      <div className="mt-1 flex items-center rounded-lg border border-[#e2d6c9] bg-white focus-within:ring-2 focus-within:ring-[#e8412c]">
        {prefix && <span className="pl-3 text-[#8a8178]">{prefix}</span>}
        <input id={id} type="number" inputMode="decimal" step={step} value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="h-10 w-full min-w-0 rounded-lg bg-transparent px-2 text-base tabular-nums outline-none" />
        {suffix && <span className="pr-3 text-[13px] text-[#8a8178]">{suffix}</span>}
      </div>
    </label>
  );
}

function Section({ title, icon: Icon, right, children }: { title: string; icon: typeof Truck; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#eadfd3] bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e7dd] px-4 py-3">
        <h2 className="flex items-center gap-2 text-[17px] font-bold"><Icon className="h-5 w-5 text-[#e8412c]" aria-hidden />{title}</h2>
        {right}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function CommandCenter() {
  const [selected, setSelected] = useState<string[]>([]); // empty = all clients
  const [query, setQuery] = useState("");
  const [loads, setLoads] = useState<LoadRow[]>(LOADS0);
  const [simMin, setSimMin] = useState(0); // simulated minutes since open
  const [live, setLive] = useState(true);
  const [openCheck, setOpenCheck] = useState<string | null>(null);
  const [calcTruck, setCalcTruck] = useState("t1");
  const [calc, setCalc] = useState<CalcIn>({
    gross: 7500, loaded: 2500, deadhead: 250, fuel: 3.85, mpg: 6.8, payCpm: 0.65, maintCpm: 0.17,
    truckPmt: 550, trailerPmt: 200, insurance: 450, eld: 45, other: 75, dispatchPct: 5, factoringPct: 2.5,
  });

  // Live clock: 1 simulated minute every 2 s (detention timers, HOS countdowns)
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setSimMin((m) => m + 1), 2000);
    return () => clearInterval(id);
  }, [live]);

  const truckById = useMemo(() => Object.fromEntries(TRUCKS.map((t) => [t.id, t])), []);
  const carrierById = useMemo(() => Object.fromEntries(CARRIERS.map((c) => [c.id, c])), []);
  const inScope = (carrierId: string) => selected.length === 0 || selected.includes(carrierId);

  const hosNow = (t: TruckRow) => {
    const driving = loads.some((l) => l.truckId === t.id && (l.status === "IN_TRANSIT" || l.status === "DISPATCHED"));
    const used = driving ? simMin : 0;
    return { drive: t.hos.drive - used, shift: t.hos.shift - simMin, cycle: t.hos.cycle - used };
  };

  const q = query.trim().toLowerCase();
  const scopedLoads = loads.filter((l) => inScope(l.carrierId) && (!q || [l.id, l.origin, l.dest, l.broker, l.dispatcher, truckById[l.truckId].unit, truckById[l.truckId].driver].join(" ").toLowerCase().includes(q)));
  const scopedTrucks = TRUCKS.filter((t) => inScope(t.carrierId));

  // KPIs (gross recognised on delivery; pipeline = not yet delivered)
  const delivered = scopedLoads.filter((l) => l.delivered);
  const pipeline = scopedLoads.filter((l) => !l.delivered);
  const sum = (ls: LoadRow[], f: (l: LoadRow) => number) => ls.reduce((s, l) => s + f(l), 0);
  const gross = sum(delivered, (l) => l.gross);
  const loadedMi = sum(delivered, (l) => l.loaded);
  const deadMi = sum(delivered, (l) => l.deadhead);
  const allLoaded = sum(scopedLoads, (l) => l.loaded), allDead = sum(scopedLoads, (l) => l.deadhead);
  const rpm = r2(div(sum(scopedLoads, (l) => l.gross), allLoaded + allDead));
  const dhPct = r2(div(allDead, allLoaded + allDead) * 100);
  const lights = scopedTrucks.map((t) => ({ t, ...truckLight(t) }));
  const activeTrucks = lights.filter((x) => x.light !== "RED");
  const busy = new Set(scopedLoads.filter((l) => l.status !== "FACTORED" && l.status !== "POD_UPLOADED").map((l) => l.truckId));
  const utilization = r2(div(activeTrucks.filter((x) => busy.has(x.t.id)).length, activeTrucks.length) * 100);
  const bpoFee = sum(delivered, (l) => (l.gross * carrierById[l.carrierId].feePct) / 100);

  // Alerts
  const alerts = useMemo(() => {
    const out: { sev: "CRITICAL" | "WARNING"; icon: typeof Truck; title: string; detail: string; who: string }[] = [];
    for (const l of scopedLoads) {
      if ((l.status === "AT_PICKUP" || l.status === "AT_DELIVERY") && l.arrivedOffsetMin !== undefined) {
        const waited = simMin - Math.max(l.arrivedOffsetMin, l.apptOffsetMin);
        if (waited >= FREE_TIME - 30) {
          const bill = Math.ceil(Math.max(0, waited - FREE_TIME) / 15) * 15;
          out.push({ sev: waited >= FREE_TIME ? "CRITICAL" : "WARNING", icon: Timer, who: "Dispatch",
            title: `${waited >= FREE_TIME ? "Detention running" : "Free time ending"} · ${l.id}`,
            detail: `${LABEL[l.status]} ${l.status === "AT_PICKUP" ? l.origin : l.dest} · waited ${hm(waited)}${bill ? ` · bill ${usd((bill / 60) * DETENTION_RATE)}` : ""}` });
        }
      }
    }
    for (const t of scopedTrucks) {
      const h = hosNow(t);
      if (h.drive <= 120 || h.shift <= 120) out.push({ sev: h.drive <= 60 ? "CRITICAL" : "WARNING", icon: Clock, who: "Dispatch · Safety", title: `HOS low · Truck ${t.unit}`, detail: `${t.driver}: drive ${hm(h.drive)}, shift ${hm(h.shift)}` });
      const tl = truckLight(t);
      if (tl.light === "RED") out.push({ sev: "CRITICAL", icon: ShieldAlert, who: "Safety · Fleet", title: `Out of service · Truck ${t.unit}`, detail: tl.reasons.join(" · ") });
      else if (t.milesToPm <= 2000) out.push({ sev: "WARNING", icon: Wrench, who: "Fleet → Dispatch", title: `PM due · Truck ${t.unit}`, detail: `${t.milesToPm.toLocaleString()} mi left; book toward a service center` });
      for (const d of t.docs) if (d.expiresInDays !== null && d.expiresInDays >= 0 && d.expiresInDays <= 30) out.push({ sev: "WARNING", icon: FileCheck2, who: "Safety", title: `${d.type} expiring · Truck ${t.unit}`, detail: `${t.driver} · in ${d.expiresInDays} days` });
    }
    for (const c of CARRIERS.filter((c) => inScope(c.id)))
      for (const [k, v] of Object.entries(c.csa)) if (v != null && v >= (CSA_THRESHOLDS[k] ?? 101)) out.push({ sev: "WARNING", icon: ShieldAlert, who: "Safety", title: `CSA alert · ${c.name}`, detail: `${k.replace("_", " ").toLowerCase()} ${v}% (threshold ${CSA_THRESHOLDS[k]}%)` });
    return out.sort((a, b) => (a.sev === b.sev ? 0 : a.sev === "CRITICAL" ? -1 : 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedLoads.map((l) => l.id + l.status).join(), selected.join(), simMin]);

  // Dispatchers
  const dispatchers = Object.keys(DISPATCHER_STATS).map((name) => {
    const mine = scopedLoads.filter((l) => l.dispatcher === name);
    const trucks = new Set(mine.map((l) => l.truckId)).size;
    const g = sum(mine, (l) => l.gross), lm = sum(mine, (l) => l.loaded), dm = sum(mine, (l) => l.deadhead);
    const s = DISPATCHER_STATS[name];
    const dh = r2(div(dm, lm + dm) * 100);
    const gpt = div(g, trucks);
    const score = Math.max(0, Math.round(Math.min(1, gpt / DISPATCHER_TARGETS.grossPerTruck) * 40 + Math.max(0, Math.min(1, (DISPATCHER_TARGETS.deadhead * 2 - dh) / DISPATCHER_TARGETS.deadhead)) * 20 + (s.otd / 100) * 20 + (s.preBooked / 100) * 20 - 5 * s.overrides));
    return { name, loads: mine.length, trucks, gross: g, gpt, rpm: r2(div(g, lm + dm)), dh, ...s, score };
  }).filter((d) => d.loads > 0).sort((a, b) => b.score - a.score);

  // Actions
  const runCheck = (id: string) => {
    setLoads((ls) => ls.map((l) => {
      if (l.id !== id) return l;
      const t = truckById[l.truckId];
      return { ...l, check: runGate(l, t, hosNow(t), carrierById[l.carrierId]) };
    }));
    setOpenCheck(id);
  };
  const advance = (id: string) => setLoads((ls) => ls.map((l) => {
    if (l.id !== id) return l;
    const next = FLOW[FLOW.indexOf(l.status) + 1];
    if (!next) return l;
    return { ...l, status: next, delivered: l.delivered || next === "POD_UPLOADED", arrivedOffsetMin: next === "AT_PICKUP" || next === "AT_DELIVERY" ? simMin : l.arrivedOffsetMin, apptOffsetMin: next === "AT_PICKUP" || next === "AT_DELIVERY" ? simMin : l.apptOffsetMin };
  }));
  const loadTruckIntoCalc = (truckId: string) => {
    setCalcTruck(truckId);
    const t = truckById[truckId];
    const ls = loads.filter((l) => l.truckId === truckId);
    setCalc((c) => ({
      ...c,
      gross: ls.length ? sum(ls, (l) => l.gross) : c.gross, loaded: ls.length ? sum(ls, (l) => l.loaded) : c.loaded,
      deadhead: ls.length ? sum(ls, (l) => l.deadhead) : c.deadhead, mpg: t.costs.mpg, payCpm: t.costs.payCpm,
      truckPmt: t.costs.truckPmt, trailerPmt: t.costs.trailerPmt, insurance: t.costs.insurance, eld: t.costs.eld,
      dispatchPct: carrierById[t.carrierId].feePct,
    }));
  };
  const econ = economics(calc);
  const set = (k: keyof CalcIn) => (v: number) => setCalc((c) => ({ ...c, [k]: v }));
  const toggleCarrier = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const clock = new Date(Date.UTC(2026, 11, 7, 15, 0) + simMin * 60000);
  const checkLoad = loads.find((l) => l.id === openCheck);

  return (
    <div className="min-h-screen bg-[#fbf3ea] text-[#141414] [font-family:'Inter_Tight',Inter,system-ui,sans-serif]">
      {/* Top bar */}
      <header className="bg-[#141414] text-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="text-[22px] font-extrabold tracking-tight"><span className="text-[#e8412c]">OM</span>-OS Command Center</div>
            <div className="text-[13px] text-white/60">Dispatch · Fleet · Safety in one board · sample data</div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/hos" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e8412c] px-4 text-[14px] font-semibold hover:bg-[#d23a26] focus-visible:outline-2 focus-visible:outline-white"><Clock className="h-4 w-4" />Live HOS</a>
            <div className="text-right">
              <div className="text-[13px] text-white/60">Central time</div>
              <div className="font-semibold tabular-nums">{clock.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" })}</div>
            </div>
            <button onClick={() => setLive((v) => !v)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-[14px] font-semibold hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[#e8412c]">
              {live ? <><span className="h-2 w-2 animate-pulse rounded-full bg-[#e8412c]" />Live<Pause className="h-4 w-4" /></> : <>Paused<Play className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] space-y-5 px-4 py-5 sm:px-6">
        {/* Client filter */}
        <div className="flex flex-wrap items-center gap-2">
          <Building2 className="h-4 w-4 text-[#6b6259]" aria-hidden />
          <button onClick={() => setSelected([])} className={`h-10 rounded-full px-4 text-[14px] font-semibold ring-1 ${selected.length === 0 ? "bg-[#141414] text-white ring-[#141414]" : "bg-white ring-[#e2d6c9] hover:ring-[#141414]"}`}>All clients · {CARRIERS.length}</button>
          {CARRIERS.map((c) => {
            const on = selected.includes(c.id);
            const n = TRUCKS.filter((t) => t.carrierId === c.id).length;
            return (
              <button key={c.id} onClick={() => toggleCarrier(c.id)} aria-pressed={on} title={`${c.mc} · USDOT ${c.dot}`}
                className={`h-10 rounded-full px-4 text-[14px] ring-1 ${on ? "bg-[#e8412c] text-white ring-[#e8412c]" : "bg-white ring-[#e2d6c9] hover:ring-[#141414]"}`}>
                {c.name} <span className={on ? "text-white/80" : "text-[#8a8178]"}>· {n} trucks</span>
              </button>
            );
          })}
          <div className="ml-auto flex h-10 w-full items-center gap-2 rounded-full bg-white px-4 ring-1 ring-[#e2d6c9] focus-within:ring-2 focus-within:ring-[#e8412c] sm:w-72">
            <Search className="h-4 w-4 text-[#8a8178]" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Load, truck, driver, broker…" className="w-full bg-transparent text-base outline-none" aria-label="Search loads" />
            {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X className="h-4 w-4" /></button>}
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Kpi icon={DollarSign} label="Delivered gross · week" value={usd(gross)} sub={`${usd(sum(pipeline, (l) => l.gross))} still in pipeline`} />
          <Kpi icon={Gauge} label="All-in RPM" value={`$${rpm.toFixed(2)}`} sub={`Loaded RPM $${r2(div(sum(scopedLoads, (l) => l.gross), allLoaded)).toFixed(2)}`} tone={rpm >= 2.3 ? "green" : rpm >= 2 ? "amber" : "red"} />
          <Kpi icon={Route} label="Deadhead" value={`${dhPct.toFixed(1)}%`} sub={`${allDead.toLocaleString()} empty of ${(allLoaded + allDead).toLocaleString()} mi`} tone={dhPct <= 10 ? "green" : dhPct <= 15 ? "amber" : "red"} />
          <Kpi icon={Activity} label="Truck utilization" value={`${utilization.toFixed(0)}%`} sub={`${activeTrucks.filter((x) => busy.has(x.t.id)).length} of ${activeTrucks.length} runnable trucks under load`} tone={utilization >= 85 ? "green" : "amber"} />
          <Kpi icon={ShieldCheck} label="Fleet status" value={`${lights.filter((x) => x.light === "GREEN").length} · ${lights.filter((x) => x.light === "YELLOW").length} · ${lights.filter((x) => x.light === "RED").length}`} sub="Green · Yellow · Red" tone={lights.some((x) => x.light === "RED") ? "red" : "green"} />
          <Kpi icon={DollarSign} label="BPO fee earned" value={usd(bpoFee)} sub={`${r2(div(bpoFee, gross) * 100)}% of delivered gross`} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Load board */}
          <Section title="Load & dispatch tracker" icon={Truck} right={<span className="text-[13px] text-[#6b6259]">{scopedLoads.length} loads · run the Safety & HOS check before dispatching</span>}>
            <div className="-mx-4 overflow-x-auto px-4 pb-2" style={{ scrollSnapType: "x mandatory" }}>
              <div className="flex gap-3">
                {FLOW.map((st) => {
                  const col = scopedLoads.filter((l) => l.status === st);
                  return (
                    <div key={st} className="w-[248px] flex-none rounded-xl bg-[#f7efe6] p-2" style={{ scrollSnapAlign: "start" }}>
                      <div className="flex items-center justify-between px-1 pb-2 text-[13px] font-semibold"><span>{LABEL[st]}</span><span className="rounded-full bg-white px-2 tabular-nums">{col.length}</span></div>
                      <div className="space-y-2">
                        {col.length === 0 && <div className="rounded-lg border border-dashed border-[#e2d6c9] p-3 text-center text-[13px] text-[#8a8178]">No loads</div>}
                        {col.map((l) => {
                          const t = truckById[l.truckId];
                          const tl = truckLight(t);
                          const h = hosNow(t);
                          const waited = l.arrivedOffsetMin !== undefined ? simMin - Math.max(l.arrivedOffsetMin, l.apptOffsetMin) : 0;
                          const atStop = st === "AT_PICKUP" || st === "AT_DELIVERY";
                          const blocked = st === "BOOKED" && l.check?.result === "BLOCK";
                          const needsCheck = st === "BOOKED" && !l.check;
                          return (
                            <article key={l.id} className="rounded-lg border border-[#eadfd3] bg-white p-3 text-[13px] shadow-[0_1px_0_#eadfd3]">
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-bold">{l.id}</div>
                                <LightPill light={tl.light} />
                              </div>
                              <div className="mt-1 flex items-center gap-1 font-semibold">{l.origin}<ArrowRight className="h-3 w-3 flex-none" aria-hidden />{l.dest}</div>
                              <div className="mt-1 text-[#6b6259]">{carrierById[l.carrierId].name.split(" ")[0]} · #{t.unit} · {t.driver}</div>
                              <div className="mt-2 flex items-baseline justify-between tabular-nums">
                                <span className="text-[15px] font-bold">{usd(l.gross)}</span>
                                <span className="text-[#6b6259]">${r2(div(l.gross, l.loaded + l.deadhead)).toFixed(2)}/mi · {l.loaded + l.deadhead} mi</span>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-1">
                                {atStop && <span className={`rounded px-1.5 py-0.5 font-semibold ${waited >= FREE_TIME ? "bg-[#e8412c] text-white" : waited >= FREE_TIME - 30 ? "bg-[#fff3d1] text-[#8a6100]" : "bg-[#f3ece4]"}`}><Timer className="mr-1 inline h-3 w-3" />{hm(waited)}{waited >= FREE_TIME ? " detention" : " waiting"}</span>}
                                {(st === "IN_TRANSIT" || st === "DISPATCHED" || st === "BOOKED") && <span className={`rounded px-1.5 py-0.5 ${h.drive <= 120 ? "bg-[#fff3d1] text-[#8a6100] font-semibold" : "bg-[#f3ece4]"}`}><Clock className="mr-1 inline h-3 w-3" />{hm(h.drive)} drive</span>}
                                {t.milesToPm <= 2000 && <span className="rounded bg-[#fff3d1] px-1.5 py-0.5 text-[#8a6100]"><Wrench className="mr-1 inline h-3 w-3" />PM {t.milesToPm.toLocaleString()} mi</span>}
                                {l.check && <span className={`rounded px-1.5 py-0.5 font-semibold ${l.check.result === "PASS" ? "bg-[#e3f1e8] text-[#1f6b3f]" : l.check.result === "WARN" ? "bg-[#fff3d1] text-[#8a6100]" : "bg-[#e8412c] text-white"}`}>Check: {l.check.result}</span>}
                              </div>
                              <div className="mt-3 flex gap-2">
                                {st === "BOOKED" && (
                                  <button onClick={() => runCheck(l.id)} className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md bg-[#141414] px-2 font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-[#e8412c]">
                                    <ShieldCheck className="h-4 w-4" />Safety & HOS check
                                  </button>
                                )}
                                {st !== "FACTORED" && (
                                  <button onClick={() => advance(l.id)} disabled={blocked || needsCheck}
                                    title={needsCheck ? "Run the Safety & HOS check first" : blocked ? "Blocked by Safety check; OM override required" : `Move to ${LABEL[FLOW[FLOW.indexOf(st) + 1]]}`}
                                    className="inline-flex h-9 items-center justify-center gap-1 rounded-md px-2 font-semibold ring-1 ring-[#e2d6c9] hover:ring-[#141414] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#e8412c]">
                                    {st === "BOOKED" ? "Dispatch" : "Next"}<ChevronRight className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {checkLoad?.check && (
              <div role="dialog" aria-label={`Safety check for ${checkLoad.id}`} className={`mt-4 rounded-xl border p-4 ${checkLoad.check.result === "BLOCK" ? "border-[#e8412c] bg-[#fff1ee]" : checkLoad.check.result === "WARN" ? "border-[#f2dc9a] bg-[#fffaf0]" : "border-[#bfe0cb] bg-[#f3faf5]"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 font-bold">
                    {checkLoad.check.result === "BLOCK" ? <XCircle className="h-5 w-5 text-[#e8412c]" /> : checkLoad.check.result === "WARN" ? <AlertTriangle className="h-5 w-5 text-[#b07d00]" /> : <CheckCircle2 className="h-5 w-5 text-[#1f6b3f]" />}
                    {checkLoad.id} · {checkLoad.check.result === "BLOCK" ? "Blocked: cannot dispatch" : checkLoad.check.result === "WARN" ? "Allowed with warnings" : "Cleared to dispatch"}
                  </div>
                  <button onClick={() => setOpenCheck(null)} aria-label="Close check result" className="rounded p-1 hover:bg-black/5"><X className="h-4 w-4" /></button>
                </div>
                {checkLoad.check.reasons.length === 0 ? <p className="mt-2 text-[14px]">HOS, equipment status, PM interval, weight, state restrictions and carrier CSA all clear.</p> : (
                  <ul className="mt-2 space-y-1 text-[14px]">
                    {checkLoad.check.reasons.map((r, i) => (
                      <li key={i} className="flex gap-2"><span className={`mt-0.5 h-fit rounded px-1.5 text-[11px] font-bold ${r.severity === "BLOCK" ? "bg-[#e8412c] text-white" : "bg-[#fff3d1] text-[#8a6100]"}`}>{r.severity}</span>{r.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Section>

          {/* Alerts */}
          <Section title="Needs attention" icon={AlertTriangle} right={<span className="rounded-full bg-[#e8412c] px-2.5 py-0.5 text-[13px] font-bold text-white tabular-nums">{alerts.length}</span>}>
            <ul className="-my-2 max-h-[560px] divide-y divide-[#f0e7dd] overflow-y-auto">
              {alerts.length === 0 && <li className="py-6 text-center text-[14px] text-[#6b6259]">Nothing needs attention for this filter.</li>}
              {alerts.map((a, i) => (
                <li key={i} className="flex gap-3 py-3">
                  <a.icon className={`mt-0.5 h-5 w-5 flex-none ${a.sev === "CRITICAL" ? "text-[#e8412c]" : "text-[#b07d00]"}`} aria-hidden />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold">{a.title}</div>
                    <div className="text-[13px] text-[#6b6259]">{a.detail}</div>
                    <div className="mt-0.5 text-[12px] font-semibold text-[#8a8178]">{a.who}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        {/* Unit economics */}
        <Section title="Unit economics calculator" icon={Calculator} right={
          <label className="flex items-center gap-2 text-[14px]">
            <span className="text-[#6b6259]">Load from truck</span>
            <select value={calcTruck} onChange={(e) => loadTruckIntoCalc(e.target.value)} className="h-10 rounded-lg border border-[#e2d6c9] bg-white px-2 text-base">
              {TRUCKS.map((t) => <option key={t.id} value={t.id}>#{t.unit} · {carrierById[t.carrierId].name}</option>)}
            </select>
          </label>
        }>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-5">
              <fieldset>
                <legend className="mb-2 text-[14px] font-bold">Week revenue & miles</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Field label="Gross" prefix="$" value={calc.gross} onChange={set("gross")} step={50} />
                  <Field label="Loaded miles" value={calc.loaded} onChange={set("loaded")} step={10} />
                  <Field label="Deadhead miles" value={calc.deadhead} onChange={set("deadhead")} step={10} />
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2 flex items-center gap-1 text-[14px] font-bold"><Fuel className="h-4 w-4" />Variable costs</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Field label="Diesel" prefix="$" suffix="/gal" value={calc.fuel} onChange={set("fuel")} step={0.01} />
                  <Field label="MPG" value={calc.mpg} onChange={set("mpg")} step={0.1} />
                  <Field label="Driver pay" prefix="$" suffix="/mi" value={calc.payCpm} onChange={set("payCpm")} step={0.01} />
                  <Field label="Maint. + tires" prefix="$" suffix="/mi" value={calc.maintCpm} onChange={set("maintCpm")} step={0.01} />
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2 text-[14px] font-bold">Fixed weekly costs</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Field label="Truck pmt" prefix="$" value={calc.truckPmt} onChange={set("truckPmt")} step={10} />
                  <Field label="Trailer pmt" prefix="$" value={calc.trailerPmt} onChange={set("trailerPmt")} step={10} />
                  <Field label="Insurance" prefix="$" value={calc.insurance} onChange={set("insurance")} step={10} />
                  <Field label="ELD / software" prefix="$" value={calc.eld} onChange={set("eld")} step={5} />
                  <Field label="Other" prefix="$" value={calc.other} onChange={set("other")} step={5} />
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2 text-[14px] font-bold">Fees on gross</legend>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Dispatch service fee (BPO)" suffix="%" value={calc.dispatchPct} onChange={set("dispatchPct")} step={0.5} />
                  <Field label="Factoring fee" suffix="%" value={calc.factoringPct} onChange={set("factoringPct")} step={0.25} />
                </div>
              </fieldset>
            </div>

            <div className="rounded-2xl bg-[#141414] p-5 text-white">
              <div className="text-[13px] text-white/60">Net profit this week</div>
              <div className={`mt-1 text-[clamp(36px,6vw,52px)] font-extrabold leading-none tabular-nums ${econ.net >= 0 ? "text-white" : "text-[#ff7a66]"}`}>{usd(econ.net)}</div>
              <div className="mt-2 text-[14px] text-white/70">{econ.margin.toFixed(1)}% margin · operating ratio {econ.or.toFixed(1)}%</div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: "All-in RPM", v: `$${econ.rpm.toFixed(2)}` }, { k: "CPM", v: `$${econ.cpm.toFixed(2)}` },
                  { k: "Break-even RPM", v: `$${econ.beRpm.toFixed(2)}` }, { k: "Deadhead", v: `${econ.deadheadPct.toFixed(1)}%` },
                ].map((m) => (
                  <div key={m.k} className="rounded-xl bg-white/5 p-3"><div className="text-[12px] text-white/60">{m.k}</div><div className="text-[20px] font-bold tabular-nums">{m.v}</div></div>
                ))}
              </div>

              {/* RPM vs break-even meter */}
              <div className="mt-5">
                <div className="mb-1 flex justify-between text-[12px] text-white/60"><span>$0</span><span>RPM vs break-even</span><span>${(Math.max(econ.rpm, econ.beRpm) * 1.25).toFixed(2)}</span></div>
                <div className="relative h-3 rounded-full bg-white/10">
                  <div className={`absolute inset-y-0 left-0 rounded-full ${econ.rpm >= econ.beRpm ? "bg-[#3fae6a]" : "bg-[#e8412c]"}`} style={{ width: `${Math.min(100, div(econ.rpm, Math.max(econ.rpm, econ.beRpm) * 1.25) * 100)}%` }} />
                  <div className="absolute -top-1 h-5 w-0.5 bg-white" style={{ left: `${Math.min(100, div(econ.beRpm, Math.max(econ.rpm, econ.beRpm) * 1.25) * 100)}%` }} title="Break-even" />
                </div>
                <div className="mt-1 text-[13px] text-white/70">{econ.rpm >= econ.beRpm ? `$${(econ.rpm - econ.beRpm).toFixed(2)}/mi above break-even` : `$${(econ.beRpm - econ.rpm).toFixed(2)}/mi below break-even`} · fuel ${econ.fuelCpm.toFixed(2)}/mi</div>
              </div>

              {/* Cost stack */}
              <div className="mt-5">
                <div className="mb-2 text-[13px] text-white/60">Where the gross goes</div>
                <div className="flex h-4 overflow-hidden rounded-full bg-white/10">
                  {econ.parts.map((p) => <div key={p.k} style={{ width: `${Math.max(0, div(p.v, Math.max(calc.gross, econ.parts.reduce((s, x) => s + x.v, 0))) * 100)}%`, background: p.c === "#141414" ? "#f5efe8" : p.c }} title={`${p.k}: ${usd(p.v)}`} />)}
                </div>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
                  {econ.parts.map((p) => (
                    <li key={p.k} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.c === "#141414" ? "#f5efe8" : p.c }} />{p.k}</span><span className="tabular-nums text-white/80">{usd(p.v)}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Section>

        <div className="grid gap-5 xl:grid-cols-2">
          {/* Fleet G/Y/R */}
          <Section title="Fleet status · Green / Yellow / Red" icon={Wrench}>
            <div className="overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead><tr className="text-left text-[12px] text-[#6b6259]"><th className="pb-2 font-semibold">Truck</th><th className="pb-2 font-semibold">Status</th><th className="pb-2 text-right font-semibold">To PM</th><th className="pb-2 font-semibold">Drive left</th><th className="pb-2 font-semibold">Why</th></tr></thead>
                <tbody className="divide-y divide-[#f0e7dd]">
                  {lights.sort((a, b) => ["RED", "YELLOW", "GREEN"].indexOf(a.light) - ["RED", "YELLOW", "GREEN"].indexOf(b.light)).map(({ t, light, reasons }) => (
                    <tr key={t.id} className="align-top">
                      <td className="py-2 pr-3"><div className="font-semibold">#{t.unit} · {t.equip.replace("_", " ").toLowerCase()}</div><div className="text-[12px] text-[#6b6259]">{carrierById[t.carrierId].name}</div></td>
                      <td className="py-2 pr-3"><LightPill light={light} /></td>
                      <td className={`whitespace-nowrap py-2 pr-3 text-right tabular-nums ${t.milesToPm <= 2000 ? "font-semibold text-[#b07d00]" : ""}`}>{t.milesToPm.toLocaleString()} mi</td>
                      <td className="whitespace-nowrap py-2 pr-3 tabular-nums">{hm(hosNow(t).drive)}</td>
                      <td className="py-2 text-[13px] text-[#6b6259]">{reasons.join(" · ") || "All clear"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {/* Dispatcher performance + trend */}
          <Section title="Team performance" icon={Users}>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_GROSS} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e8412c" stopOpacity={0.35} /><stop offset="100%" stopColor="#e8412c" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#f0e7dd" vertical={false} />
                  <XAxis dataKey="wk" tick={{ fontSize: 12, fill: "#6b6259" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v: number) => `$${v / 1000}k`} tick={{ fontSize: 12, fill: "#6b6259" }} axisLine={false} tickLine={false} width={44} />
                  <Tooltip formatter={(v) => usd(Number(v))} labelFormatter={(l) => `Week of ${l}`} />
                  <Area type="monotone" dataKey="gross" name="Org gross" stroke="#e8412c" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 text-[13px] text-[#6b6259]">Org weekly gross, last 8 weeks (all clients)</div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead><tr className="text-right text-[12px] text-[#6b6259]"><th className="pb-2 text-left font-semibold">Dispatcher</th><th className="pb-2 font-semibold">Gross</th><th className="pb-2 font-semibold">Per truck</th><th className="pb-2 font-semibold">RPM</th><th className="pb-2 font-semibold">DH %</th><th className="pb-2 font-semibold">OTD</th><th className="pb-2 font-semibold">Pre-booked</th><th className="pb-2 font-semibold">Score</th></tr></thead>
                <tbody className="divide-y divide-[#f0e7dd] text-right tabular-nums">
                  {dispatchers.map((d) => (
                    <tr key={d.name}>
                      <td className="py-2 text-left font-semibold">{d.name}<span className="ml-1 text-[12px] font-normal text-[#6b6259]">{d.trucks} trucks</span></td>
                      <td className="py-2">{usd(d.gross)}</td><td className="py-2">{usd(d.gpt)}</td><td className="py-2">${d.rpm.toFixed(2)}</td>
                      <td className={`py-2 ${d.dh > 10 ? "text-[#e8412c]" : ""}`}>{d.dh.toFixed(1)}</td><td className="py-2">{d.otd}%</td><td className="py-2">{d.preBooked}%</td>
                      <td className="py-2"><span className={`inline-block min-w-10 rounded-full px-2 py-0.5 text-center font-bold ${d.score >= 75 ? "bg-[#e3f1e8] text-[#1f6b3f]" : d.score >= 55 ? "bg-[#fff3d1] text-[#8a6100]" : "bg-[#fde3de] text-[#b4301f]"}`}>{d.score}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        <p className="pb-6 text-[12px] text-[#8a8178]">Sample data for the prototype. Gross counts on delivery; RPM and deadhead cover all loads in view. Formulas: docs/KPI_FORMULAS.md.</p>
      </main>
    </div>
  );
}
