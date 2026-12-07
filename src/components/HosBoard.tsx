"use client";

/**
 * Live HOS board + Safety & HOS gate.
 * Reads /api/hos (Samsara or demo) every 60 s; runs /api/gate for a load.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, RefreshCw, Search, Settings, ShieldCheck, Truck, XCircle } from "lucide-react";
import type { DriverHos, EldSnapshot } from "@/lib/eld/types";

interface GateResponse {
  result: "PASS" | "WARN" | "BLOCK";
  reasons: { code: string; severity: "WARN" | "BLOCK"; message: string }[];
  tripDriveMin: number;
  tripOnDutyMin: number;
  milesToNextPm: number | null;
  source: { provider: string; live: boolean; fetchedAt: string };
  error?: string;
}

const hm = (m: number | null) => (m == null ? "—" : `${Math.floor(Math.max(0, m) / 60)}h ${String(Math.max(0, m) % 60).padStart(2, "0")}m`);
const STATUS: Record<DriverHos["dutyStatus"], { label: string; cls: string }> = {
  driving: { label: "Driving", cls: "bg-[#141414] text-white" },
  onDuty: { label: "On duty", cls: "bg-[#fff3d1] text-[#8a6100]" },
  offDuty: { label: "Off duty", cls: "bg-[#f3ece4] text-[#6b6259]" },
  sleeperBed: { label: "Sleeper", cls: "bg-[#e8ecfb] text-[#3b4bb0]" },
  yardMove: { label: "Yard move", cls: "bg-[#f3ece4] text-[#6b6259]" },
  personalConveyance: { label: "Personal", cls: "bg-[#f3ece4] text-[#6b6259]" },
  unknown: { label: "Unknown", cls: "bg-[#f3ece4] text-[#6b6259]" },
};

function Meter({ left, of, warn }: { left: number; of: number; warn: number }) {
  const pctLeft = Math.max(0, Math.min(100, (left / of) * 100));
  const tone = left <= 0 ? "bg-[#e8412c]" : left <= warn ? "bg-[#e0a100]" : "bg-[#2f7d4f]";
  return (
    <div className="min-w-[96px]">
      <div className={`text-[14px] font-semibold tabular-nums ${left <= 0 ? "text-[#e8412c]" : left <= warn ? "text-[#8a6100]" : ""}`}>{hm(left)}</div>
      <div className="mt-1 h-1.5 rounded-full bg-[#efe6dc]"><div className={`h-full rounded-full ${tone}`} style={{ width: `${pctLeft}%` }} /></div>
    </div>
  );
}

function Num({ label, value, onChange, suffix }: { label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  const id = `g-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <label htmlFor={id} className="block">
      <span className="text-[13px] text-[#6b6259]">{label}</span>
      <div className="mt-1 flex items-center rounded-lg border border-[#e2d6c9] bg-white focus-within:ring-2 focus-within:ring-[#e8412c]">
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full min-w-0 rounded-lg bg-transparent px-3 text-base tabular-nums outline-none" />
        {suffix && <span className="pr-3 text-[13px] text-[#8a8178]">{suffix}</span>}
      </div>
    </label>
  );
}

export default function HosBoard() {
  const [snap, setSnap] = useState<EldSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "driving" | "violation">("all");
  const [carrier, setCarrier] = useState<string>("");
  const [driverId, setDriverId] = useState("");
  const [form, setForm] = useState({ deadhead: "60", loaded: "780", weight: "38000", dest: "GA", nextPm: "", hosBasic: "" });
  const [nonCarb, setNonCarb] = useState(false);
  const [gate, setGate] = useState<GateResponse | null>(null);
  const [checking, setChecking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/hos", { cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const s = (await r.json()) as EldSnapshot;
      setSnap(s);
      setErr(null);
      setDriverId((cur) => cur || s.drivers[0]?.driverId || "");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  const drivers = useMemo(() => snap?.drivers ?? [], [snap]);
  const counts = {
    driving: drivers.filter((d) => d.dutyStatus === "driving").length,
    low: drivers.filter((d) => Math.min(d.driveMin, d.shiftMin) <= 120).length,
    violation: drivers.filter((d) => d.violationMin > 0).length,
  };
  const carriers = Array.from(new Set(drivers.map((d) => d.carrierName).filter(Boolean))) as string[];
  const shown = drivers.filter((d) => {
    if (carrier && d.carrierName !== carrier) return false;
    if (q && !`${d.driverName} ${d.vehicleName ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (filter === "low") return Math.min(d.driveMin, d.shiftMin) <= 120;
    if (filter === "driving") return d.dutyStatus === "driving";
    if (filter === "violation") return d.violationMin > 0;
    return true;
  });
  const selected = drivers.find((d) => d.driverId === driverId);

  const runCheck = async () => {
    if (!driverId) return;
    setChecking(true);
    setGate(null);
    const n = (s: string) => (s.trim() === "" ? null : Number(s));
    try {
      const r = await fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId, deadheadMiles: n(form.deadhead) ?? 0, loadedMiles: n(form.loaded) ?? 0, weightLbs: n(form.weight) ?? 0,
          destinationState: form.dest, nextPmOdometer: n(form.nextPm), restrictedStates: nonCarb ? ["CA"] : [], hosBasicPct: n(form.hosBasic),
        }),
      });
      setGate((await r.json()) as GateResponse);
    } catch (e) {
      setGate({ result: "WARN", reasons: [], tripDriveMin: 0, tripOnDutyMin: 0, milesToNextPm: null, source: { provider: "", live: false, fetchedAt: "" }, error: (e as Error).message });
    } finally {
      setChecking(false);
    }
  };
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen bg-[#fbf3ea] text-[#141414] [font-family:'Inter_Tight',Inter,system-ui,sans-serif]">
      <header className="bg-[#141414] text-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <Link href="/" className="inline-flex items-center gap-1 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" />Command Center</Link>
            <h1 className="text-[22px] font-extrabold tracking-tight"><span className="text-[#e8412c]">Live HOS</span> & Safety gate</h1>
          </div>
          <div className="flex items-center gap-3">
            {snap && (
              <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${snap.live ? "bg-[#2f7d4f]" : "bg-white/10"}`}>
                {snap.live ? "Live · Samsara" : "Demo data"}
              </span>
            )}
            <Link href="/settings" aria-label="Settings" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"><Settings className="h-4 w-4" /></Link>
            <button onClick={load} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-[14px] font-semibold hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[#e8412c]">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] space-y-5 px-4 py-5 sm:px-6">
        {(snap?.note || err) && (
          <div className="rounded-xl border border-[#f2dc9a] bg-[#fffaf0] px-4 py-3 text-[14px]">
            {err ? `Could not load HOS: ${err}` : snap?.note}
            {snap && !snap.live && <span className="text-[#6b6259]"> Connect carriers on the <Link href="/settings" className="font-semibold underline">Settings</Link> page.</span>}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {([["all", `All drivers · ${drivers.length}`], ["driving", `Driving · ${counts.driving}`], ["low", `Under 2h left · ${counts.low}`], ["violation", `In violation · ${counts.violation}`]] as const).map(([k, label]) => (
            <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k}
              className={`h-10 rounded-full px-4 text-[14px] font-semibold ring-1 ${filter === k ? (k === "violation" ? "bg-[#e8412c] text-white ring-[#e8412c]" : "bg-[#141414] text-white ring-[#141414]") : "bg-white ring-[#e2d6c9] hover:ring-[#141414]"}`}>
              {label}
            </button>
          ))}
          {carriers.length > 1 && (
            <select value={carrier} onChange={(e) => setCarrier(e.target.value)} aria-label="Carrier" className="h-10 rounded-full bg-white px-4 text-[14px] font-semibold ring-1 ring-[#e2d6c9]">
              <option value="">All carriers · {carriers.length}</option>
              {carriers.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          <div className="ml-auto flex h-10 w-full items-center gap-2 rounded-full bg-white px-4 ring-1 ring-[#e2d6c9] focus-within:ring-2 focus-within:ring-[#e8412c] sm:w-72">
            <Search className="h-4 w-4 text-[#8a8178]" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Driver or truck…" aria-label="Search drivers" className="w-full bg-transparent text-base outline-none" />
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
          <section className="rounded-2xl border border-[#eadfd3] bg-white">
            <header className="flex items-center justify-between border-b border-[#f0e7dd] px-4 py-3">
              <h2 className="flex items-center gap-2 text-[17px] font-bold"><Clock className="h-5 w-5 text-[#e8412c]" />Drivers' clocks</h2>
              <span className="text-[13px] text-[#6b6259]">{snap ? `Updated ${new Date(snap.fetchedAt).toLocaleTimeString()}` : "Loading…"} · auto-refresh 60 s</span>
            </header>
            <div className="overflow-x-auto p-4">
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="text-left text-[12px] text-[#6b6259]">
                    <th className="pb-2 font-semibold">Driver</th><th className="pb-2 font-semibold">Status</th><th className="pb-2 font-semibold">Drive (11h)</th>
                    <th className="pb-2 font-semibold">Shift (14h)</th><th className="pb-2 font-semibold">Cycle (70h)</th><th className="pb-2 font-semibold">Break in</th><th className="pb-2 text-right font-semibold">Odometer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e7dd]">
                  {shown.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-[#6b6259]">{snap ? "No drivers match this filter." : "Loading drivers…"}</td></tr>}
                  {shown.map((d) => (
                    <tr key={d.driverId} onClick={() => setDriverId(d.driverId)} className={`cursor-pointer align-top hover:bg-[#fbf6f0] ${d.driverId === driverId ? "bg-[#fff6ef]" : ""}`}>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold">{d.driverName}{d.violationMin > 0 && <span className="ml-2 rounded bg-[#e8412c] px-1.5 text-[11px] font-bold text-white">VIOLATION</span>}</div>
                        <div className="flex items-center gap-1 text-[12px] text-[#6b6259]"><Truck className="h-3 w-3" />{d.vehicleName ?? "No truck"}{d.carrierName ? ` · ${d.carrierName}` : ""}</div>
                      </td>
                      <td className="py-2.5 pr-3"><span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-semibold ${STATUS[d.dutyStatus].cls}`}>{STATUS[d.dutyStatus].label}</span></td>
                      <td className="py-2.5 pr-3"><Meter left={d.driveMin} of={660} warn={120} /></td>
                      <td className="py-2.5 pr-3"><Meter left={d.shiftMin} of={840} warn={120} /></td>
                      <td className="py-2.5 pr-3"><Meter left={d.cycleMin} of={4200} warn={600} /></td>
                      <td className={`whitespace-nowrap py-2.5 pr-3 tabular-nums ${d.breakMin != null && d.breakMin <= 30 ? "font-semibold text-[#8a6100]" : ""}`}>{hm(d.breakMin)}</td>
                      <td className="whitespace-nowrap py-2.5 text-right tabular-nums">{d.odometerMi != null ? `${d.odometerMi.toLocaleString()} mi` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="h-fit rounded-2xl border border-[#eadfd3] bg-white">
            <header className="border-b border-[#f0e7dd] px-4 py-3">
              <h2 className="flex items-center gap-2 text-[17px] font-bold"><ShieldCheck className="h-5 w-5 text-[#e8412c]" />Check a load before booking</h2>
            </header>
            <form className="space-y-3 p-4" onSubmit={(e) => { e.preventDefault(); runCheck(); }}>
              <label htmlFor="g-driver" className="block">
                <span className="text-[13px] text-[#6b6259]">Driver</span>
                <select id="g-driver" value={driverId} onChange={(e) => { setDriverId(e.target.value); setGate(null); }} className="mt-1 h-10 w-full rounded-lg border border-[#e2d6c9] bg-white px-2 text-base">
                  {drivers.map((d) => <option key={d.driverId} value={d.driverId}>{d.driverName}{d.vehicleName ? ` · ${d.vehicleName}` : ""}</option>)}
                </select>
              </label>
              {selected && <p className="text-[13px] text-[#6b6259]">Now: drive {hm(selected.driveMin)}, shift {hm(selected.shiftMin)}, cycle {hm(selected.cycleMin)}</p>}
              <div className="grid grid-cols-2 gap-3">
                <Num label="Deadhead to pickup" suffix="mi" value={form.deadhead} onChange={set("deadhead")} />
                <Num label="Loaded miles" suffix="mi" value={form.loaded} onChange={set("loaded")} />
                <Num label="Weight" suffix="lb" value={form.weight} onChange={set("weight")} />
                <label htmlFor="g-dest" className="block">
                  <span className="text-[13px] text-[#6b6259]">Delivery state</span>
                  <input id="g-dest" maxLength={2} value={form.dest} onChange={(e) => set("dest")(e.target.value.toUpperCase())} className="mt-1 h-10 w-full rounded-lg border border-[#e2d6c9] bg-white px-3 text-base uppercase outline-none focus:ring-2 focus:ring-[#e8412c]" />
                </label>
                <Num label="Next PM at odometer" suffix="mi" value={form.nextPm} onChange={set("nextPm")} />
                <Num label="Carrier HOS BASIC" suffix="%" value={form.hosBasic} onChange={set("hosBasic")} />
              </div>
              <label className="flex min-h-11 items-center gap-2 text-[14px]">
                <input type="checkbox" checked={nonCarb} onChange={(e) => setNonCarb(e.target.checked)} className="h-5 w-5 accent-[#e8412c]" />
                Truck is not CARB compliant (blocks California)
              </label>
              <button type="submit" disabled={!driverId || checking} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#141414] font-semibold text-white hover:bg-black disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#e8412c]">
                <ShieldCheck className="h-4 w-4" />{checking ? "Checking…" : "Run Safety & HOS check"}
              </button>
            </form>

            {gate && (
              <div className={`m-4 mt-0 rounded-xl border p-4 ${gate.error ? "border-[#f2dc9a] bg-[#fffaf0]" : gate.result === "BLOCK" ? "border-[#e8412c] bg-[#fff1ee]" : gate.result === "WARN" ? "border-[#f2dc9a] bg-[#fffaf0]" : "border-[#bfe0cb] bg-[#f3faf5]"}`} role="status">
                {gate.error ? <p className="text-[14px]">Check failed: {gate.error}</p> : (
                  <>
                    <div className="flex items-center gap-2 font-bold">
                      {gate.result === "BLOCK" ? <XCircle className="h-5 w-5 text-[#e8412c]" /> : gate.result === "WARN" ? <AlertTriangle className="h-5 w-5 text-[#b07d00]" /> : <CheckCircle2 className="h-5 w-5 text-[#1f6b3f]" />}
                      {gate.result === "BLOCK" ? "Blocked: do not book" : gate.result === "WARN" ? "OK with warnings" : "Cleared to book"}
                    </div>
                    <p className="mt-1 text-[13px] text-[#6b6259]">Trip ≈ {hm(gate.tripDriveMin)} driving, {hm(gate.tripOnDutyMin)} on duty{gate.milesToNextPm != null ? ` · PM in ${gate.milesToNextPm.toLocaleString()} mi` : ""} · {gate.source.live ? "live Samsara clocks" : "demo clocks"}</p>
                    {gate.reasons.length > 0 && (
                      <ul className="mt-2 space-y-1 text-[14px]">
                        {gate.reasons.map((r, i) => (
                          <li key={i} className="flex gap-2"><span className={`mt-0.5 h-fit rounded px-1.5 text-[11px] font-bold ${r.severity === "BLOCK" ? "bg-[#e8412c] text-white" : "bg-[#fff3d1] text-[#8a6100]"}`}>{r.severity}</span>{r.message}</li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
        <p className="pb-6 text-[12px] text-[#8a8178]">Trip time assumes 50 mph average and 2 h on duty for pickup and delivery. Rules: docs/KPI_FORMULAS.md §6.</p>
      </main>
    </div>
  );
}
