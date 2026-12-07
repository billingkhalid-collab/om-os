import { getEldSnapshot } from "@/lib/eld";
import { safetyHosGate, type Light } from "@/lib/kpi";

interface Body {
  driverId: string;
  deadheadMiles: number;
  loadedMiles: number;
  weightLbs: number;
  destinationState: string;
  nextPmOdometer?: number | null;
  restrictedStates?: string[];
  truckLight?: Light;
  driverLight?: Light;
  hosBasicPct?: number | null;
}

const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);

export async function POST(request: Request) {
  let b: Body;
  try { b = (await request.json()) as Body; } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!b.driverId) return Response.json({ error: "driverId is required" }, { status: 400 });

  const snap = await getEldSnapshot();
  const d = snap.drivers.find((x) => x.driverId === b.driverId);
  if (!d) return Response.json({ error: "Driver not found in ELD" }, { status: 404 });

  const deadhead = num(b.deadheadMiles), loaded = num(b.loadedMiles);
  const milesToNextPm = b.nextPmOdometer && d.odometerMi != null ? Math.round(b.nextPmOdometer - d.odometerMi) : null;
  const gate = safetyHosGate({
    truckLight: b.truckLight ?? "GREEN",
    driverLight: b.driverLight ?? "GREEN",
    driveRemainingMin: d.driveMin,
    shiftRemainingMin: d.shiftMin,
    cycleRemainingMin: d.cycleMin,
    deadheadMiles: deadhead,
    loadedMiles: loaded,
    weightLbs: num(b.weightLbs),
    milesToNextPm,
    destinationState: (b.destinationState ?? "").toUpperCase(),
    restrictedStates: (b.restrictedStates ?? []).map((s) => s.toUpperCase()),
    carrierBasics: b.hosBasicPct != null ? { HOS_COMPLIANCE: b.hosBasicPct } : {},
    basicThresholds: { HOS_COMPLIANCE: 65 },
  });

  const reasons = [...gate.reasons];
  if (d.violationMin > 0) reasons.unshift({ code: "HOS_IN_VIOLATION", severity: "BLOCK", message: `Driver is in HOS violation now (${d.violationMin} min)` });
  const toPickupMin = Math.round((deadhead / 50) * 60);
  if (d.breakMin != null && d.breakMin < toPickupMin) reasons.push({ code: "BREAK_DUE", severity: "WARN", message: `30-min break due in ${d.breakMin} min, before reaching pickup` });
  const result = reasons.some((r) => r.severity === "BLOCK") ? "BLOCK" : reasons.length ? "WARN" : "PASS";

  return Response.json({
    result,
    reasons,
    tripDriveMin: gate.tripDriveMin,
    tripOnDutyMin: gate.tripOnDutyMin,
    milesToNextPm,
    driver: d,
    source: { provider: snap.provider, live: snap.live, fetchedAt: snap.fetchedAt },
  });
}
