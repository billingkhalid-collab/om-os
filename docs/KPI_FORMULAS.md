# OM-OS · KPI & Financial Formulas (Phase 1)

Backend source of truth: `src/lib/kpi.ts`. Materialized values go to `KpiSnapshot` (metric key in brackets).
Rules: gross is recognised on **delivery**; aggregate by **summing first, then dividing** (never average per-load RPMs); percentages are 0–100; divide-by-zero returns 0.

## 1. Revenue & miles

| KPI | Formula | Notes |
|---|---|---|
| Gross [`gross`] | Σ (Linehaul + Fuel surcharge + Approved accessorials) | Only loads with `deliveredAt` in period. TONU counts at TONU amount. |
| Total miles | Loaded miles + Deadhead miles | Deadhead = empty miles from previous drop to this pickup. |
| **All-in RPM** [`rpm_all`] | Gross ÷ (Loaded + Deadhead) | The real earning per mile driven. Primary RPM for OM. |
| Loaded RPM [`rpm_loaded`] | Gross ÷ Loaded miles | What brokers quote; use only for lane/rate comparison. |
| **Deadhead %** [`deadhead_pct`] | Deadhead ÷ (Loaded + Deadhead) × 100 | Target: < 10% dry van/reefer, < 15% flatbed. |

Example: $3,000 gross, 1,000 loaded, 120 deadhead → All-in RPM = 3,000 / 1,120 = **$2.68**, Loaded RPM = **$3.00**, Deadhead = 120 / 1,120 = **10.7%**.

## 2. Unit economics (per truck, per week)

```
Fuel CPM          = Fuel price per gallon ÷ MPG
Variable costs    = (Fuel CPM + Maint CPM + Tires CPM + Tolls CPM) × Total miles
                    + Driver pay  (PER_MILE: rate × paid miles | PERCENT: % × Gross | FLAT)
                    + Dispatch fee (BPO %) × Gross
                    + Factoring fee % × Gross
Fixed costs       = Truck pmt + Trailer pmt + Insurance + ELD/Software + Permits + Other   (weekly)
Total cost        = Fixed + Variable
CPM               = Total cost ÷ Total miles
Net profit        = Gross − Total cost
Net margin %      = Net profit ÷ Gross × 100
Operating ratio % = Total cost ÷ Gross × 100            (< 100 = profitable; healthy ≤ 90)
Profit per mile   = All-in RPM − CPM
Break-even gross  = (Fixed + Flat driver pay + Per-mile costs × Miles) ÷ (1 − p)
                    p = Dispatch % + Factoring % + Driver % (if % pay)
Break-even RPM    = Break-even gross ÷ Total miles
```

## 3. Truck utilization & fleet health

| KPI | Formula |
|---|---|
| **Asset utilization %** [`utilization_pct`] | Revenue days ÷ Available days × 100. Revenue day = truck under a load (Dispatched → Delivered, incl. deadhead to pickup). Available days = days ACTIVE minus planned home time. Shop days are **not** removed, so breakdowns lower utilization. |
| Mileage utilization % [`mileage_util_pct`] | Actual total miles ÷ Target miles × 100 (default target 2,500/wk solo, 5,000/wk team). |
| Downtime % [`downtime_pct`] | Σ WorkOrder.downtimeHours ÷ Period hours × 100 |
| Maintenance CPM [`maint_cpm`] | Σ WorkOrder.totalCost ÷ Total miles |

## 4. BPO commission billing (ServiceInvoice)

Billable loads: status DELIVERED or later (POD_UPLOADED, INVOICED, FACTORED, PAID) plus TONU, inside the billing week (carrier's `invoiceDayOfWeek`).

| Model | Fee |
|---|---|
| PERCENT_OF_GROSS | Σ billable gross × Fee % |
| FLAT_PER_TRUCK_WEEK | Active trucks × Flat (active = ≥ 1 billable load in the week) |
| FLAT_PER_LOAD | Billable loads × Flat |
| HYBRID | Σ over trucks of max(Truck gross × Fee %, Minimum per truck) |

`Total = Fee + Safety plan fee + Adjustments`. Effective rate % = Fee ÷ Gross base × 100 (lets you compare carriers on different models). Loads cancelled after invoicing become a negative adjustment on the next invoice.

## 5. Dispatcher & team KPIs (OM performance)

| KPI | Formula |
|---|---|
| Gross per dispatcher / week | Σ gross of loads where `dispatcherId` = user |
| Gross per truck / week | Dispatcher gross ÷ trucks assigned to that dispatcher |
| Reload time (min) | Next load `bookedAt` − previous load `deliveredAt`, same truck. ≤ 0 = pre-booked. |
| Pre-booked reload % | Reloads with reload time ≤ 0 ÷ All reloads × 100 |
| OTD % | Delivery stops with `arrivedAt` ≤ appointment end ÷ All delivery stops × 100 |
| Dispatcher score (0–100) | 40 × min(1, Gross per truck ÷ target) + 20 × deadhead factor + 20 × OTD + 20 × Pre-booked − 5 per overridden Safety BLOCK |

## 6. Automated triggers

- **Detention**: clock = max(arrival, appointment). Billable min = max(0, wait − free time), rounded up to 15 min. Amount = billable min ÷ 60 × hourly rate. Warn 30 min before free time ends. **Layover** when wait ≥ 24 h or the appointment moves to another day.
- **Green/Yellow/Red**: RED if a required document is expired/missing, an out-of-service work order is open, a DVIR defect is uncorrected, or PM is overdue. YELLOW if a document expires within 30 days or PM is due within 2,000 mi. RED units cannot be assigned to loads.
- **Safety & HOS gate** (before booking): trip drive time = (deadhead + loaded) ÷ 50 mph. BLOCK when the truck or driver is RED, the 70-hour cycle can't cover trip on-duty time, the load is overweight (> 45,000 lb payload), PM falls due mid-trip, or the truck isn't allowed in the destination state (e.g. non-CARB to CA). WARN when today's clock can't reach pickup, PM is within 2,000 mi, or a carrier BASIC is over threshold. Only an OM/Admin can override a BLOCK, with a written reason (audited).
