/** Normalised HOS snapshot, same shape for every ELD provider. Minutes, rounded down. */
export type DutyStatus = "offDuty" | "sleeperBed" | "driving" | "onDuty" | "yardMove" | "personalConveyance" | "unknown";

export interface DriverHos {
  driverId: string; // "<sourceId>:<eld driver id>" so ids never collide across carriers
  carrierName: string | null;
  driverName: string;
  vehicleId: string | null;
  vehicleName: string | null;
  dutyStatus: DutyStatus;
  driveMin: number; // left of 11h
  shiftMin: number; // left of 14h
  cycleMin: number; // left of 70h/8d (or 60/7)
  cycleTomorrowMin: number | null; // cycle hours that come back tomorrow
  breakMin: number | null; // time until the 30-min break is required
  violationMin: number; // current shift + cycle violation time
  odometerMi: number | null;
}

export interface EldSnapshot {
  provider: "samsara" | "demo";
  live: boolean;
  note: string | null;
  sources: { id: string; carrierName: string; ok: boolean; error: string | null; drivers: number }[];
  fetchedAt: string;
  drivers: DriverHos[];
}
