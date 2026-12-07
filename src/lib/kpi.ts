/**
 * OM-OS · KPI & financial formulas (backend source of truth)
 *
 * Every function here is pure and unit-testable. Money is handled in cents-safe
 * number math (round at the edges with `round2`); convert Prisma Decimal with
 * `Number(decimal)` or `decimal.toNumber()` before calling.
 *
 * Conventions
 *  - "Gross" is recognised on DELIVERY (load.deliveredAt in period). Booked-gross
 *    is a separate pipeline metric and never mixed into RPM.
 *  - Miles: total = loaded + deadhead. All-in RPM uses total miles.
 *  - Percentages are returned as 0-100 numbers, not 0-1 fractions.
 *  - Division by zero returns 0 (never NaN / Infinity) so dashboards stay clean.
 */

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100 || 0; // || 0 drops -0
export const safeDiv = (a: number, b: number) => (b === 0 || !Number.isFinite(b) ? 0 : a / b);
export const pct = (part: number, whole: number) => round2(safeDiv(part, whole) * 100);

// ---------------------------------------------------------------------------
// 1. Load-level revenue & miles
// ---------------------------------------------------------------------------

export interface LoadMoney {
  linehaulRate: number;
  fuelSurcharge: number;
  /** only APPROVED / BILLED accessorials */
  approvedAccessorials: number;
  loadedMiles: number;
  deadheadMiles: number;
}

/** Gross = Linehaul + Fuel Surcharge + Approved Accessorials */
export const loadGross = (l: LoadMoney) => round2(l.linehaulRate + l.fuelSurcharge + l.approvedAccessorials);

/** Total miles = Loaded + Deadhead */
export const totalMiles = (l: Pick<LoadMoney, "loadedMiles" | "deadheadMiles">) => l.loadedMiles + l.deadheadMiles;

/** All-in RPM = Gross / (Loaded + Deadhead). The number the truck actually earns per mile driven. */
export const rpmAllIn = (gross: number, loadedMiles: number, deadheadMiles: number) =>
  round2(safeDiv(gross, loadedMiles + deadheadMiles));

/** Loaded RPM = Gross / Loaded miles. The number brokers quote; use for lane comparison only. */
export const rpmLoaded = (gross: number, loadedMiles: number) => round2(safeDiv(gross, loadedMiles));

/** Deadhead % = Deadhead / (Loaded + Deadhead) × 100 */
export const deadheadPct = (loadedMiles: number, deadheadMiles: number) =>
  pct(deadheadMiles, loadedMiles + deadheadMiles);

/** Aggregates over many loads: sum first, then divide (never average per-load RPMs). */
export function aggregateLoads(loads: LoadMoney[]) {
  const gross = loads.reduce((s, l) => s + loadGross(l), 0);
  const loaded = loads.reduce((s, l) => s + l.loadedMiles, 0);
  const deadhead = loads.reduce((s, l) => s + l.deadheadMiles, 0);
  return {
    loads: loads.length,
    gross: round2(gross),
    loadedMiles: loaded,
    deadheadMiles: deadhead,
    totalMiles: loaded + deadhead,
    rpmAllIn: rpmAllIn(gross, loaded, deadhead),
    rpmLoaded: rpmLoaded(gross, loaded),
    deadheadPct: deadheadPct(loaded, deadhead),
  };
}

// ---------------------------------------------------------------------------
// 2. Unit economics per truck / week
// ---------------------------------------------------------------------------

export interface TruckWeekInput {
  gross: number;
  loadedMiles: number;
  deadheadMiles: number;
  // fixed weekly
  truckPayment: number;
  trailerPayment: number;
  insurance: number;
  eldAndSoftware: number;
  permits: number;
  otherFixed: number;
  // variable
  fuelPricePerGallon: number;
  mpg: number;
  maintenanceCpm: number;
  tiresCpm: number;
  tollsCpm: number;
  // driver pay
  driverPayType: "PER_MILE" | "PERCENT_OF_GROSS" | "FLAT";
  /** $/mile for PER_MILE (paid on all miles), % for PERCENT_OF_GROSS, $ for FLAT */
  driverPayRate: number;
  driverPaysDeadhead?: boolean; // PER_MILE only; default true
  // fees on gross
  dispatchFeePct: number; // BPO fee
  factoringFeePct: number;
}

export function unitEconomics(i: TruckWeekInput) {
  const miles = i.loadedMiles + i.deadheadMiles;

  // Fuel CPM = Fuel price / MPG
  const fuelCpm = safeDiv(i.fuelPricePerGallon, i.mpg);
  const fuelCost = fuelCpm * miles;
  const maintenanceCost = i.maintenanceCpm * miles;
  const tiresCost = i.tiresCpm * miles;
  const tollsCost = i.tollsCpm * miles;

  const driverPaidMiles = i.driverPaysDeadhead === false ? i.loadedMiles : miles;
  const driverPay =
    i.driverPayType === "PER_MILE"
      ? i.driverPayRate * driverPaidMiles
      : i.driverPayType === "PERCENT_OF_GROSS"
        ? (i.driverPayRate / 100) * i.gross
        : i.driverPayRate;

  const dispatchFee = (i.dispatchFeePct / 100) * i.gross;
  const factoringFee = (i.factoringFeePct / 100) * i.gross;

  const fixed = i.truckPayment + i.trailerPayment + i.insurance + i.eldAndSoftware + i.permits + i.otherFixed;
  const variable = fuelCost + maintenanceCost + tiresCost + tollsCost + driverPay + dispatchFee + factoringFee;
  const totalCost = fixed + variable;
  const netProfit = i.gross - totalCost;

  // Break-even RPM: the all-in RPM at which net profit = 0 for the same miles.
  //   gross·(1 − p) = fixed + perMile·miles  (+ flat driver pay)
  //   p = share of gross paid out (dispatch % + factoring % + driver % when % pay)
  const pctOfGross =
    (i.dispatchFeePct + i.factoringFeePct + (i.driverPayType === "PERCENT_OF_GROSS" ? i.driverPayRate : 0)) / 100;
  const perMileCosts =
    fuelCpm + i.maintenanceCpm + i.tiresCpm + i.tollsCpm +
    (i.driverPayType === "PER_MILE" ? i.driverPayRate * safeDiv(driverPaidMiles, miles) : 0);
  const flatDriver = i.driverPayType === "FLAT" ? i.driverPayRate : 0;
  const breakEvenGross = safeDiv(fixed + flatDriver + perMileCosts * miles, 1 - pctOfGross);

  return {
    miles,
    rpmAllIn: rpmAllIn(i.gross, i.loadedMiles, i.deadheadMiles),
    rpmLoaded: rpmLoaded(i.gross, i.loadedMiles),
    deadheadPct: deadheadPct(i.loadedMiles, i.deadheadMiles),
    fuelCpm: round2(fuelCpm),
    costs: {
      fuel: round2(fuelCost),
      maintenance: round2(maintenanceCost),
      tires: round2(tiresCost),
      tolls: round2(tollsCost),
      driverPay: round2(driverPay),
      dispatchFee: round2(dispatchFee),
      factoringFee: round2(factoringFee),
      fixed: round2(fixed),
    },
    totalCost: round2(totalCost),
    /** CPM = Total cost / Total miles (all costs incl. fees) */
    cpm: round2(safeDiv(totalCost, miles)),
    netProfit: round2(netProfit),
    /** Net margin % = Net / Gross × 100 */
    marginPct: pct(netProfit, i.gross),
    /** Operating ratio % = Total cost / Gross × 100 (below 100 = profitable) */
    operatingRatio: pct(totalCost, i.gross),
    /** Net profit per mile = (RPM − CPM) */
    profitPerMile: round2(safeDiv(netProfit, miles)),
    breakEvenGross: round2(breakEvenGross),
    breakEvenRpm: round2(safeDiv(breakEvenGross, miles)),
  };
}

// ---------------------------------------------------------------------------
// 3. Truck utilization & fleet health
// ---------------------------------------------------------------------------

/**
 * Asset (day) utilization % = Revenue days / Available days × 100
 *   Revenue day   = a calendar day on which the truck was under a load
 *                   (DISPATCHED → DELIVERED, deadhead to pickup included).
 *   Available day = calendar days in period while truck status = ACTIVE,
 *                   minus planned home time. Shop days are NOT subtracted:
 *                   breakdowns must hurt utilization.
 */
export const assetUtilizationPct = (revenueDays: number, availableDays: number) => pct(revenueDays, availableDays);

/**
 * Mileage utilization % = Actual total miles / Target miles × 100
 *   Target default: 2,500 mi/week solo, 5,000 mi/week team (org-configurable).
 */
export const mileageUtilizationPct = (actualMiles: number, targetMiles: number) => pct(actualMiles, targetMiles);

/** Downtime % = Out-of-service hours / Period hours × 100 (from WorkOrder.downtimeHours) */
export const downtimePct = (downtimeHours: number, periodHours: number) => pct(downtimeHours, periodHours);

/** Maintenance cost per mile = Σ WorkOrder.totalCost / Total miles */
export const maintenanceCpm = (maintenanceCost: number, miles: number) => round2(safeDiv(maintenanceCost, miles));

// ---------------------------------------------------------------------------
// 4. BPO commission (what we bill the carrier)
// ---------------------------------------------------------------------------

export interface BillableLoad {
  truckId: string;
  gross: number;
  status: string; // only DELIVERED and later, plus TONU, are billable
}

export interface ServiceTerms {
  model: "PERCENT_OF_GROSS" | "FLAT_PER_TRUCK_WEEK" | "FLAT_PER_LOAD" | "HYBRID";
  feePct?: number; // e.g. 5
  flatAmount?: number; // per truck-week or per load
  minPerTruck?: number; // HYBRID floor per active truck
  safetyPlanFee?: number; // flat monthly/weekly add-on
  adjustments?: number; // credits (−) or extras (+)
}

const BILLABLE = new Set(["DELIVERED", "POD_UPLOADED", "INVOICED", "FACTORED", "PAID", "TONU"]);

/**
 * PERCENT_OF_GROSS:    fee = Σ billable gross × feePct
 * FLAT_PER_TRUCK_WEEK: fee = active trucks × flat  (active = ≥1 billable load in week)
 * FLAT_PER_LOAD:       fee = billable loads × flat
 * HYBRID:              fee = Σ_trucks max(truckGross × feePct, minPerTruck)
 * total = fee + safetyPlanFee + adjustments
 */
export function bpoCommission(loads: BillableLoad[], t: ServiceTerms) {
  const billable = loads.filter((l) => BILLABLE.has(l.status));
  const grossBase = billable.reduce((s, l) => s + l.gross, 0);
  const byTruck = new Map<string, number>();
  for (const l of billable) byTruck.set(l.truckId, (byTruck.get(l.truckId) ?? 0) + l.gross);
  const rate = (t.feePct ?? 0) / 100;

  let fee = 0;
  switch (t.model) {
    case "PERCENT_OF_GROSS":
      fee = grossBase * rate;
      break;
    case "FLAT_PER_TRUCK_WEEK":
      fee = byTruck.size * (t.flatAmount ?? 0);
      break;
    case "FLAT_PER_LOAD":
      fee = billable.length * (t.flatAmount ?? 0);
      break;
    case "HYBRID":
      for (const g of byTruck.values()) fee += Math.max(g * rate, t.minPerTruck ?? 0);
      break;
  }
  const total = fee + (t.safetyPlanFee ?? 0) + (t.adjustments ?? 0);
  return {
    grossBase: round2(grossBase),
    billableLoads: billable.length,
    activeTrucks: byTruck.size,
    fee: round2(fee),
    effectiveRatePct: pct(fee, grossBase),
    total: round2(total),
  };
}

// ---------------------------------------------------------------------------
// 5. Dispatcher / team KPIs
// ---------------------------------------------------------------------------

/**
 * Reload time (min) = next load bookedAt − previous load deliveredAt, same truck.
 *   ≤ 0 means the reload was pre-booked before delivery (best practice).
 */
export const reloadMinutes = (prevDeliveredAt: Date, nextBookedAt: Date) =>
  Math.round((nextBookedAt.getTime() - prevDeliveredAt.getTime()) / 60000);

/** Pre-booked reload % = reloads with reloadMinutes ≤ 0 / all reloads × 100 */
export const preBookedPct = (reloads: number[]) => pct(reloads.filter((m) => m <= 0).length, reloads.length);

/** On-time delivery % = deliveries with arrivedAt ≤ appointmentEnd (or start + grace) / all deliveries */
export const otdPct = (onTime: number, total: number) => pct(onTime, total);

export function dispatcherScore(k: {
  grossPerTruckWeek: number;
  targetGrossPerTruckWeek: number; // e.g. 7,000
  deadheadPct: number;
  targetDeadheadPct: number; // e.g. 10
  otdPct: number;
  preBookedPct: number;
  safetyBlocksOverridden: number;
}) {
  // Weighted 0-100: 40 gross, 20 deadhead, 20 OTD, 20 pre-booked; −5 per overridden BLOCK
  const g = Math.min(1, safeDiv(k.grossPerTruckWeek, k.targetGrossPerTruckWeek)) * 40;
  const d = Math.max(0, Math.min(1, safeDiv(k.targetDeadheadPct * 2 - k.deadheadPct, k.targetDeadheadPct))) * 20;
  const o = (k.otdPct / 100) * 20;
  const p = (k.preBookedPct / 100) * 20;
  return Math.max(0, Math.round(g + d + o + p - 5 * k.safetyBlocksOverridden));
}

// ---------------------------------------------------------------------------
// 6. Detention / layover triggers
// ---------------------------------------------------------------------------

/**
 * Clock starts at max(arrivedAt, appointmentStart) — early arrival does not count.
 * Billable min = max(0, (departedAt ?? now) − clockStart − freeTime), rounded UP to 15-min.
 * Amount = billable min / 60 × hourly rate. Layover when the wait crosses 24h
 * or the appointment is pushed to another day.
 */
export function detention(
  s: { arrivedAt: Date; departedAt?: Date | null; appointmentStart: Date; freeTimeMinutes: number; ratePerHour: number },
  now = new Date(),
) {
  const start = Math.max(s.arrivedAt.getTime(), s.appointmentStart.getTime());
  const end = (s.departedAt ?? now).getTime();
  const waited = Math.max(0, Math.round((end - start) / 60000));
  const raw = Math.max(0, waited - s.freeTimeMinutes);
  const billable = Math.ceil(raw / 15) * 15;
  return {
    waitedMinutes: waited,
    billableMinutes: billable,
    amount: round2((billable / 60) * s.ratePerHour),
    warnAt: s.freeTimeMinutes - 30, // alert dispatcher 30 min before free time ends
    isLayover: waited >= 24 * 60,
  };
}

// ---------------------------------------------------------------------------
// 7. Green / Yellow / Red equipment status & Safety-HOS gate
// ---------------------------------------------------------------------------

export type Light = "GREEN" | "YELLOW" | "RED";

export function equipmentLight(x: {
  docs: { type: string; required: boolean; expiresAt?: Date | null }[];
  openOosWorkOrders: number;
  uncorrectedUnsafeDvirs: number;
  milesToNextPm: number | null; // nextDueOdometer − odometer
  pmWarningMiles: number; // org default 2,000
  docWarningDays: number; // org default 30
  now?: Date;
}): { light: Light; reasons: string[] } {
  const now = x.now ?? new Date();
  const red: string[] = [];
  const yellow: string[] = [];
  for (const d of x.docs) {
    if (!d.expiresAt) { if (d.required) red.push(`${d.type} missing`); continue; }
    const days = Math.floor((d.expiresAt.getTime() - now.getTime()) / 86400000);
    if (days < 0 && d.required) red.push(`${d.type} expired ${-days}d ago`);
    else if (days <= x.docWarningDays) yellow.push(`${d.type} expires in ${days}d`);
  }
  if (x.openOosWorkOrders > 0) red.push(`${x.openOosWorkOrders} open out-of-service work order(s)`);
  if (x.uncorrectedUnsafeDvirs > 0) red.push("DVIR defect not corrected");
  if (x.milesToNextPm !== null) {
    if (x.milesToNextPm < 0) red.push(`PM overdue by ${-x.milesToNextPm} mi`);
    else if (x.milesToNextPm <= x.pmWarningMiles) yellow.push(`PM due in ${x.milesToNextPm} mi`);
  }
  return red.length ? { light: "RED", reasons: [...red, ...yellow] } : yellow.length ? { light: "YELLOW", reasons: yellow } : { light: "GREEN", reasons: [] };
}

export interface GateInput {
  truckLight: Light;
  driverLight: Light;
  driveRemainingMin: number;
  shiftRemainingMin: number;
  cycleRemainingMin: number;
  deadheadMiles: number;
  loadedMiles: number;
  avgMph?: number; // default 50 (realistic with stops/traffic)
  onDutyStopMin?: number; // pickup + delivery on-duty, default 120
  weightLbs: number;
  maxPayloadLbs?: number; // default 45,000 (80,000 GVW − ~35,000 tare)
  milesToNextPm: number | null;
  destinationState: string;
  restrictedStates: string[]; // e.g. ["CA"] for non-CARB trucks
  carrierBasics: Partial<Record<string, number>>; // percentiles
  basicThresholds: Partial<Record<string, number>>; // e.g. { HOS_COMPLIANCE: 65 }
}

export function safetyHosGate(g: GateInput) {
  const reasons: { code: string; severity: "WARN" | "BLOCK"; message: string }[] = [];
  const mph = g.avgMph ?? 50;
  const tripDriveMin = Math.round(((g.deadheadMiles + g.loadedMiles) / mph) * 60);
  const tripOnDutyMin = tripDriveMin + (g.onDutyStopMin ?? 120);
  const toPickupMin = Math.round((g.deadheadMiles / mph) * 60);

  if (g.truckLight === "RED") reasons.push({ code: "TRUCK_RED", severity: "BLOCK", message: "Truck is RED (out of service)" });
  if (g.driverLight === "RED") reasons.push({ code: "DRIVER_RED", severity: "BLOCK", message: "Driver docs expired / not qualified" });
  if (g.cycleRemainingMin < tripOnDutyMin)
    reasons.push({ code: "HOS_CYCLE", severity: "BLOCK", message: `Trip needs ~${(tripOnDutyMin / 60).toFixed(1)}h on-duty, 70h cycle has ${(g.cycleRemainingMin / 60).toFixed(1)}h` });
  if (Math.min(g.driveRemainingMin, g.shiftRemainingMin) < toPickupMin)
    reasons.push({ code: "HOS_TODAY", severity: "WARN", message: "Cannot reach pickup on today's clock — needs 10h reset first" });
  if (g.weightLbs > (g.maxPayloadLbs ?? 45000))
    reasons.push({ code: "OVERWEIGHT", severity: "BLOCK", message: `${g.weightLbs.toLocaleString()} lbs exceeds legal payload` });
  if (g.milesToNextPm !== null) {
    const after = g.milesToNextPm - g.deadheadMiles - g.loadedMiles;
    if (after < 0) reasons.push({ code: "PM_DURING_TRIP", severity: "BLOCK", message: `PM due ${g.milesToNextPm} mi — trip is ${g.deadheadMiles + g.loadedMiles} mi. Route via service center.` });
    else if (g.milesToNextPm <= 2000) reasons.push({ code: "PM_SOON", severity: "WARN", message: `PM due in ${g.milesToNextPm} mi — prefer lanes with service centers` });
  }
  if (g.restrictedStates.includes(g.destinationState))
    reasons.push({ code: "STATE_RESTRICTED", severity: "BLOCK", message: `Truck not compliant for ${g.destinationState}` });
  for (const [basic, value] of Object.entries(g.carrierBasics)) {
    const th = g.basicThresholds[basic];
    if (value != null && th != null && value >= th)
      reasons.push({ code: `CSA_${basic}`, severity: "WARN", message: `${basic} at ${value}% (threshold ${th}%)` });
  }
  const result = reasons.some((r) => r.severity === "BLOCK") ? "BLOCK" : reasons.length ? "WARN" : "PASS";
  return { result, reasons, tripDriveMin, tripOnDutyMin } as const;
}
