import "server-only";
import { decrypt } from "../crypto";
import { db } from "../db";
import { setupStatus } from "../setup";
import { demoSnapshot } from "./demo";
import { samsaraSnapshot } from "./samsara";
import type { DriverHos, EldSnapshot } from "./types";

interface Source { id: string; carrierName: string; token: string }

async function liveSources(): Promise<Source[]> {
  const s = setupStatus();
  const out: Source[] = [];
  if (s.envToken) out.push({ id: "env", carrierName: "Default account", token: process.env.SAMSARA_API_TOKEN! });
  if (s.database && s.encryptionKey) {
    const conns = await db().eldConnection.findMany({ where: { provider: "SAMSARA" }, include: { carrier: true } });
    for (const c of conns) {
      try { out.push({ id: c.id, carrierName: c.carrier.dbaName ?? c.carrier.legalName, token: decrypt(c.tokenCiphertext) }); } catch { /* bad key: skip */ }
    }
  }
  return out;
}

/**
 * Live ELD data is served only behind the site login (OMOS_PASSWORD), because it is driver data.
 * Sources: SAMSARA_API_TOKEN (optional) + every carrier connection saved on /settings.
 */
export async function getEldSnapshot(): Promise<EldSnapshot> {
  const fetchedAt = new Date().toISOString();
  const demo = (note: string): EldSnapshot => ({ provider: "demo", live: false, note, fetchedAt, sources: [], drivers: demoSnapshot() });
  const setup = setupStatus();
  let sources: Source[] = [];
  try { sources = await liveSources(); } catch (e) { return demo(`Database error: ${(e as Error).message}. Showing demo data.`); }
  if (sources.length === 0) return demo("Demo data: no Samsara account connected yet. Add one on the Settings page.");
  if (!setup.login) return demo("A Samsara account is connected, but live data stays off until OMOS_PASSWORD protects the site.");

  const results = await Promise.all(
    sources.map(async (s) => {
      try { return { s, drivers: await samsaraSnapshot(s.token, s.id, s.carrierName), error: null as string | null }; }
      catch (e) { return { s, drivers: [] as DriverHos[], error: (e as Error).message }; }
    }),
  );
  const drivers = results.flatMap((r) => r.drivers).sort((a, b) => a.driverName.localeCompare(b.driverName));
  const failed = results.filter((r) => r.error);
  return {
    provider: "samsara",
    live: true,
    note: failed.length ? `Could not read ${failed.map((f) => `${f.s.carrierName} (${f.error})`).join(", ")}.` : null,
    fetchedAt,
    sources: results.map((r) => ({ id: r.s.id, carrierName: r.s.carrierName, ok: !r.error, error: r.error, drivers: r.drivers.length })),
    drivers,
  };
}
