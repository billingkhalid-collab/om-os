# OM-OS · Phase 1

Multi-tenant operations platform for a dispatch BPO: Dispatch + Fleet + Safety in one system.

```
prisma/schema.prisma            41 tables, 46 enums · validated with Prisma 7.10
prisma/migrations/0001_init.sql generated DDL (prisma migrate diff) + RLS/constraints appendix
prisma.config.ts                Prisma 7 config (DATABASE_URL)
src/lib/kpi.ts                  backend formulas: RPM, deadhead, CPM, break-even, utilization,
                                BPO commission, detention, Green/Yellow/Red, Safety & HOS gate
docs/KPI_FORMULAS.md            the same formulas in plain math
src/components/CommandCenter.tsx single-file OM dashboard (Tailwind + lucide-react + recharts)
```

## Drop into Next.js
```bash
npx create-next-app@latest om-os --ts --tailwind --app --src-dir
cd om-os && npm i lucide-react recharts @prisma/client@7 && npm i -D prisma@7 dotenv
# copy prisma/, prisma.config.ts, src/lib/kpi.ts, src/components/CommandCenter.tsx, docs/
echo 'DATABASE_URL="postgresql://user:pass@localhost:5432/omos"' > .env
npx prisma migrate dev --name init
```
`src/app/command-center/page.tsx`:
```tsx
import CommandCenter from "@/components/CommandCenter";
export default function Page() { return <CommandCenter />; }
```

## Design decisions
- **Two-level tenancy**: `Organization` (the BPO) → `Carrier` (client MC/DOT). Every operational row carries `organizationId`; enforce with Postgres RLS (see SQL appendix) plus a Prisma client extension that injects `organizationId`.
- **RBAC**: `User.role` (ADMIN, OM, DISPATCHER, SAFETY, FLEET, BILLING, CLIENT) + `CarrierAssignment` so a dispatcher only sees assigned carriers; `Team.managerId` scopes an OM to their dispatchers.
- **One expiring-documents table** (`ComplianceDocument`) for carrier, truck, trailer and driver docs, so one job computes all expirations and the Green/Yellow/Red light.
- **`DispatchCheck`** stores every Safety & HOS gate result with inputs and any OM override (audited).
- **Money in `Decimal`**, gross recognised on delivery, KPIs materialised in `KpiSnapshot`.

## Deploy (Vercel)
1. Push this repo to GitHub (private).
2. vercel.com → Add New → Project → import the repo → Deploy (framework: Next.js, no settings needed).
3. Phase 2 (database): add a Postgres (Neon / Vercel Postgres), set `DATABASE_URL` in Vercel → Settings → Environment Variables, then run `npx prisma migrate deploy`.

## Phase 2 · Live HOS & Safety gate (`/hos`)
- `src/lib/eld/` provider adapters: `samsara.ts` (GET /fleet/hos/clocks + /fleet/vehicles/stats, paginated), `demo.ts`.
- `GET /api/hos` normalized driver clocks · `POST /api/gate` runs the Safety & HOS gate on live clocks + odometer.
- `src/proxy.ts` site login (HTTP Basic) when `OMOS_PASSWORD` is set. Real ELD data is served only when the site is protected.
- Go live: Vercel → Settings → Environment Variables → add `SAMSARA_API_TOKEN` and `OMOS_PASSWORD` → Redeploy.

## Phase 2b · Database + per-carrier Samsara accounts (`/settings`)
- `EldConnection` model: one Samsara token per carrier, AES-256-GCM encrypted (`OMOS_ENCRYPTION_KEY`), never returned by the API.
- Vercel build runs `prisma generate`, then `prisma migrate deploy` when `DATABASE_URL` exists (`scripts/migrate.mjs`).
- Env vars: `DATABASE_URL` (added by Vercel Prisma Postgres), `OMOS_PASSWORD`, `OMOS_ENCRYPTION_KEY`. Token writes are refused unless the site login is on.
