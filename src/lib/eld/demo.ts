import type { DriverHos } from "./types";

// Sample drivers shown until a Samsara token is connected.
const carriers = ["Blue Ridge Freight LLC", "Blue Ridge Freight LLC", "Blue Ridge Freight LLC", "Prairie Line Transport", "Prairie Line Transport", "Prairie Line Transport", "Lone Oak Carriers Inc", "Great Lakes Haulers"];

const rows: [string, string, DriverHos["dutyStatus"], number, number, number, number | null, number, number][] = [
  ["Rustam Aliev", "101", "driving", 540, 600, 2900, 300, 0, 412870],
  ["Mike Doran", "104", "driving", 210, 260, 1100, 40, 0, 588120],
  ["Jasur Karimov", "117", "onDuty", 660, 840, 3600, 480, 0, 301455],
  ["Dale Whitfield", "22", "offDuty", 600, 700, 3000, 480, 0, 702310],
  ["Akmal Tursunov", "31", "driving", 95, 120, 900, 15, 0, 455900],
  ["Carlos Reyes", "38", "sleeperBed", 480, 560, 2400, 480, 0, 266040],
  ["Bekzod Nurmatov", "7", "offDuty", 660, 840, 4200, 480, 0, 519700],
  ["Kevin Marsh", "506", "driving", 0, 45, 1700, 0, 25, 390220],
];

export function demoSnapshot(): DriverHos[] {
  return rows.map(([name, unit, status, drive, shift, cycle, brk, viol, odo], i) => ({
    driverId: `demo:${i + 1}`,
    carrierName: carriers[i],
    driverName: name,
    vehicleId: `demo-v-${unit}`,
    vehicleName: `Truck ${unit}`,
    dutyStatus: status,
    driveMin: drive,
    shiftMin: shift,
    cycleMin: cycle,
    cycleTomorrowMin: null,
    breakMin: brk,
    violationMin: viol,
    odometerMi: odo,
  }));
}
