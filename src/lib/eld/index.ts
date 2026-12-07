import "server-only";
import { demoSnapshot } from "./demo";
import { samsaraSnapshot } from "./samsara";
import type { EldSnapshot } from "./types";

/**
 * Live ELD data is served only when BOTH are set in Vercel → Settings → Environment Variables:
 *   SAMSARA_API_TOKEN  read-only Samsara API token
 *   OMOS_PASSWORD      enables the login on the whole site (see src/proxy.ts)
 * Without the password the site is public, so it never shows real driver data.
 */
export async function getEldSnapshot(): Promise<EldSnapshot> {
  const token = process.env.SAMSARA_API_TOKEN;
  const fetchedAt = new Date().toISOString();
  if (!token) return { provider: "demo", live: false, note: "Demo data: no Samsara token connected yet.", fetchedAt, drivers: demoSnapshot() };
  if (!process.env.OMOS_PASSWORD)
    return { provider: "demo", live: false, note: "Samsara token found, but live data stays off until OMOS_PASSWORD protects the site.", fetchedAt, drivers: demoSnapshot() };
  try {
    return { provider: "samsara", live: true, note: null, fetchedAt, drivers: await samsaraSnapshot(token) };
  } catch (e) {
    return { provider: "demo", live: false, note: `Samsara error: ${(e as Error).message}. Showing demo data.`, fetchedAt, drivers: demoSnapshot() };
  }
}
