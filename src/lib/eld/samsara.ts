import type { DriverHos, DutyStatus } from "./types";

/**
 * Samsara read-only client.
 *  GET /fleet/hos/clocks       scope: "Read ELD Compliance Settings (US)"
 *  GET /fleet/vehicles/stats   scope: "Read Vehicle Statistics"  (types=obdOdometerMeters,gpsOdometerMeters)
 * Both paginate with ?after=<endCursor> while pagination.hasNextPage.
 */
const BASE = process.env.SAMSARA_API_BASE ?? "https://api.samsara.com";
const METERS_PER_MILE = 1609.344;
const ms2min = (ms?: number) => (typeof ms === "number" ? Math.max(0, Math.floor(ms / 60000)) : null);

interface Page<T> { data: T[]; pagination?: { endCursor: string; hasNextPage: boolean } }
interface ClockRow {
  driver?: { id?: string; name?: string };
  currentVehicle?: { id?: string; name?: string };
  currentDutyStatus?: { hosStatusType?: string };
  clocks?: {
    break?: { timeUntilBreakDurationMs?: number };
    cycle?: { cycleRemainingDurationMs?: number; cycleTomorrowDurationMs?: number };
    drive?: { driveRemainingDurationMs?: number };
    shift?: { shiftRemainingDurationMs?: number };
  };
  violations?: { cycleViolationDurationMs?: number; shiftDrivingViolationDurationMs?: number };
}
interface StatRow {
  id: string;
  name?: string;
  obdOdometerMeters?: { time: string; value: number };
  gpsOdometerMeters?: { time: string; value: number };
}

export class SamsaraError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function getAll<T>(path: string, params: Record<string, string>, token: string): Promise<T[]> {
  const out: T[] = [];
  let after: string | undefined;
  for (let page = 0; page < 50; page++) {
    const qs = new URLSearchParams({ ...params, ...(after ? { after } : {}) });
    let res = await fetch(`${BASE}${path}?${qs}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, cache: "no-store" });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1000 * Number(res.headers.get("retry-after") ?? 1)));
      res = await fetch(`${BASE}${path}?${qs}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, cache: "no-store" });
    }
    if (!res.ok) {
      const msg = res.status === 401 ? "Samsara token is invalid or expired" : res.status === 403 ? "Samsara token is missing a read scope" : `Samsara ${path} returned ${res.status}`;
      throw new SamsaraError(res.status, msg);
    }
    const body = (await res.json()) as Page<T>;
    out.push(...(body.data ?? []));
    if (!body.pagination?.hasNextPage) break;
    after = body.pagination.endCursor;
  }
  return out;
}

const STATUSES: DutyStatus[] = ["offDuty", "sleeperBed", "driving", "onDuty", "yardMove", "personalConveyance"];

export async function samsaraSnapshot(token: string, sourceId = "env", carrierName: string | null = null): Promise<DriverHos[]> {
  const [clocks, stats] = await Promise.all([
    getAll<ClockRow>("/fleet/hos/clocks", { limit: "512" }, token),
    getAll<StatRow>("/fleet/vehicles/stats", { types: "obdOdometerMeters,gpsOdometerMeters" }, token).catch(() => [] as StatRow[]),
  ]);
  const odo = new Map(stats.map((s) => [s.id, s.obdOdometerMeters?.value ?? s.gpsOdometerMeters?.value]));
  return clocks
    .filter((c) => c.driver?.id)
    .map((c) => {
      const meters = c.currentVehicle?.id ? odo.get(c.currentVehicle.id) : undefined;
      const status = c.currentDutyStatus?.hosStatusType as DutyStatus | undefined;
      return {
        driverId: `${sourceId}:${c.driver!.id!}`,
        carrierName,
        driverName: c.driver?.name ?? "Unknown driver",
        vehicleId: c.currentVehicle?.id ?? null,
        vehicleName: c.currentVehicle?.name ?? null,
        dutyStatus: status && STATUSES.includes(status) ? status : "unknown",
        driveMin: ms2min(c.clocks?.drive?.driveRemainingDurationMs) ?? 0,
        shiftMin: ms2min(c.clocks?.shift?.shiftRemainingDurationMs) ?? 0,
        cycleMin: ms2min(c.clocks?.cycle?.cycleRemainingDurationMs) ?? 0,
        cycleTomorrowMin: ms2min(c.clocks?.cycle?.cycleTomorrowDurationMs),
        breakMin: ms2min(c.clocks?.break?.timeUntilBreakDurationMs),
        violationMin: (ms2min(c.violations?.cycleViolationDurationMs) ?? 0) + (ms2min(c.violations?.shiftDrivingViolationDurationMs) ?? 0),
        odometerMi: typeof meters === "number" ? Math.round(meters / METERS_PER_MILE) : null,
      };
    })
    .sort((a, b) => a.driverName.localeCompare(b.driverName));
}
