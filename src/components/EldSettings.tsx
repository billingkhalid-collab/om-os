"use client";

/** Settings → ELD connections: one Samsara token per carrier, stored encrypted. */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, KeyRound, Plug, RefreshCw, Trash2, XCircle } from "lucide-react";

interface Setup { database: boolean; login: boolean; encryptionKey: boolean; envToken: boolean }
interface Conn {
  id: string; provider: string; tokenLast4: string; status: "UNTESTED" | "OK" | "ERROR"; lastCheckedAt: string | null;
  lastError: string | null; driverCount: number | null;
  carrier: { id: string; legalName: string; usdotNumber: string; mcNumber: string | null };
}

const STEPS: { key: keyof Setup; title: string; how: string }[] = [
  { key: "database", title: "Database connected", how: "Vercel → om-os → Storage → Create Database → Prisma Postgres → Connect to om-os, then Redeploy." },
  { key: "login", title: "Site login on (OMOS_PASSWORD)", how: "Vercel → Settings → Environment Variables → OMOS_PASSWORD = your password, then Redeploy. Username is om." },
  { key: "encryptionKey", title: "Encryption key (OMOS_ENCRYPTION_KEY)", how: "Same place: OMOS_ENCRYPTION_KEY = any long random phrase (16+ characters). Never change it later, or saved tokens stop working." },
];

export default function EldSettings() {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [conns, setConns] = useState<Conn[]>([]);
  const [form, setForm] = useState({ legalName: "", usdotNumber: "", mcNumber: "", token: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/eld/connections", { cache: "no-store" });
    const j = await r.json();
    setSetup(j.setup);
    setConns(j.connections ?? []);
    if (j.error) setMsg({ ok: false, text: j.error });
  }, []);
  useEffect(() => { load(); }, [load]);

  const ready = Boolean(setup?.database && setup.login && setup.encryptionKey);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("save"); setMsg(null);
    const r = await fetch("/api/eld/connections", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    if (!r.ok) setMsg({ ok: false, text: j.error ?? `Error ${r.status}` });
    else {
      setMsg(j.status === "OK" ? { ok: true, text: `Connected. Samsara returned ${j.driverCount} drivers.` } : { ok: false, text: `Saved, but the test failed: ${j.lastError}` });
      setForm({ legalName: "", usdotNumber: "", mcNumber: "", token: "" });
    }
    setBusy(null); load();
  };
  const retest = async (id: string) => { setBusy(id); await fetch(`/api/eld/connections?id=${id}`, { method: "PATCH" }); setBusy(null); load(); };
  const remove = async (id: string) => { setBusy(id); await fetch(`/api/eld/connections?id=${id}`, { method: "DELETE" }); setConfirmDelete(null); setBusy(null); load(); };
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const input = "mt-1 h-10 w-full rounded-lg border border-[#e2d6c9] bg-white px-3 text-base outline-none focus:ring-2 focus:ring-[#e8412c]";

  return (
    <div className="min-h-screen bg-[#fbf3ea] text-[#141414] [font-family:'Inter_Tight',Inter,system-ui,sans-serif]">
      <header className="bg-[#141414] text-white">
        <div className="mx-auto max-w-[1080px] px-4 py-4 sm:px-6">
          <Link href="/hos" className="inline-flex items-center gap-1 text-[13px] text-white/60 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" />Live HOS</Link>
          <h1 className="text-[22px] font-extrabold tracking-tight">Settings · <span className="text-[#e8412c]">ELD connections</span></h1>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-2xl border border-[#eadfd3] bg-white p-4">
          <h2 className="text-[17px] font-bold">Setup checklist</h2>
          <ul className="mt-3 space-y-3">
            {STEPS.map((s) => {
              const done = setup?.[s.key];
              return (
                <li key={s.key} className="flex gap-3">
                  {done ? <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-[#2f7d4f]" /> : <Circle className="mt-0.5 h-5 w-5 flex-none text-[#c9bcae]" />}
                  <div><div className="font-semibold">{s.title}</div>{!done && <div className="text-[14px] text-[#6b6259]">{s.how}</div>}</div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#eadfd3] bg-white">
          <header className="flex items-center justify-between border-b border-[#f0e7dd] px-4 py-3">
            <h2 className="flex items-center gap-2 text-[17px] font-bold"><Plug className="h-5 w-5 text-[#e8412c]" />Connected carriers</h2>
            <span className="text-[13px] text-[#6b6259]">{conns.length} connected</span>
          </header>
          <div className="divide-y divide-[#f0e7dd]">
            {conns.length === 0 && <p className="p-4 text-[14px] text-[#6b6259]">No carrier connected yet. Add the first one below.</p>}
            {conns.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                {c.status === "OK" ? <CheckCircle2 className="h-5 w-5 text-[#2f7d4f]" /> : c.status === "ERROR" ? <XCircle className="h-5 w-5 text-[#e8412c]" /> : <Circle className="h-5 w-5 text-[#c9bcae]" />}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{c.carrier.legalName}</div>
                  <div className="text-[13px] text-[#6b6259]">
                    USDOT {c.carrier.usdotNumber}{c.carrier.mcNumber ? ` · MC ${c.carrier.mcNumber}` : ""} · Samsara token …{c.tokenLast4}
                    {c.status === "OK" && c.driverCount != null && ` · ${c.driverCount} drivers`}
                    {c.lastCheckedAt && ` · checked ${new Date(c.lastCheckedAt).toLocaleString()}`}
                  </div>
                  {c.lastError && <div className="text-[13px] text-[#b4301f]">{c.lastError}</div>}
                </div>
                <button onClick={() => retest(c.id)} disabled={!ready || busy === c.id} className="inline-flex h-10 items-center gap-1 rounded-lg px-3 text-[14px] font-semibold ring-1 ring-[#e2d6c9] hover:ring-[#141414] disabled:opacity-40"><RefreshCw className={`h-4 w-4 ${busy === c.id ? "animate-spin" : ""}`} />Test</button>
                {confirmDelete === c.id ? (
                  <span className="flex gap-2">
                    <button onClick={() => remove(c.id)} className="h-10 rounded-lg bg-[#e8412c] px-3 text-[14px] font-semibold text-white">Remove</button>
                    <button onClick={() => setConfirmDelete(null)} className="h-10 rounded-lg px-3 text-[14px] ring-1 ring-[#e2d6c9]">Cancel</button>
                  </span>
                ) : (
                  <button onClick={() => setConfirmDelete(c.id)} disabled={!ready} aria-label={`Remove ${c.carrier.legalName}`} className="inline-flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-[#e2d6c9] hover:ring-[#e8412c] disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#eadfd3] bg-white">
          <header className="border-b border-[#f0e7dd] px-4 py-3"><h2 className="flex items-center gap-2 text-[17px] font-bold"><KeyRound className="h-5 w-5 text-[#e8412c]" />Add a carrier's Samsara account</h2></header>
          <form onSubmit={save} className="grid gap-3 p-4 sm:grid-cols-2">
            <label className="block sm:col-span-2"><span className="text-[13px] text-[#6b6259]">Carrier legal name</span><input required value={form.legalName} onChange={set("legalName")} className={input} /></label>
            <label className="block"><span className="text-[13px] text-[#6b6259]">USDOT number</span><input required inputMode="numeric" value={form.usdotNumber} onChange={set("usdotNumber")} className={input} /></label>
            <label className="block"><span className="text-[13px] text-[#6b6259]">MC number (optional)</span><input value={form.mcNumber} onChange={set("mcNumber")} className={input} /></label>
            <label className="block sm:col-span-2">
              <span className="text-[13px] text-[#6b6259]">Samsara API token (read-only: ELD Compliance + Vehicle Statistics)</span>
              <input required type="password" autoComplete="off" value={form.token} onChange={set("token")} className={input} />
              <span className="mt-1 block text-[12px] text-[#8a8178]">Stored encrypted. It is never shown again, only its last 4 characters.</span>
            </label>
            <div className="sm:col-span-2">
              <button type="submit" disabled={!ready || busy === "save"} className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#141414] px-5 font-semibold text-white hover:bg-black disabled:opacity-40">
                <Plug className="h-4 w-4" />{busy === "save" ? "Testing and saving…" : "Test and save"}
              </button>
              {!ready && setup && <span className="ml-3 text-[13px] text-[#6b6259]">Finish the setup checklist first.</span>}
            </div>
            {msg && <p role="status" className={`sm:col-span-2 rounded-lg px-3 py-2 text-[14px] ${msg.ok ? "bg-[#f3faf5] text-[#1f6b3f]" : "bg-[#fff1ee] text-[#b4301f]"}`}>{msg.text}</p>}
          </form>
        </section>
      </main>
    </div>
  );
}
