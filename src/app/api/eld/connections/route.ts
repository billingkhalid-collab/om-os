import { encrypt } from "@/lib/crypto";
import { db, defaultOrgId } from "@/lib/db";
import { samsaraSnapshot } from "@/lib/eld/samsara";
import { setupStatus } from "@/lib/setup";

const noStore = { headers: { "Cache-Control": "no-store" } };

function guard() {
  const s = setupStatus();
  if (!s.login) return "Set OMOS_PASSWORD first: tokens can only be managed on a password-protected site.";
  if (!s.database) return "Connect the database first (Vercel → Storage → Prisma Postgres).";
  if (!s.encryptionKey) return "Set OMOS_ENCRYPTION_KEY (16+ characters) first.";
  return null;
}

async function test(token: string) {
  try {
    const drivers = await samsaraSnapshot(token);
    return { status: "OK" as const, driverCount: drivers.length, lastError: null };
  } catch (e) {
    return { status: "ERROR" as const, driverCount: null, lastError: (e as Error).message };
  }
}

export async function GET() {
  const setup = setupStatus();
  if (!setup.database) return Response.json({ setup, connections: [] }, noStore);
  try {
    const rows = await db().eldConnection.findMany({ include: { carrier: true }, orderBy: { createdAt: "asc" } });
    const connections = rows.map((r) => ({
      id: r.id, provider: r.provider, tokenLast4: r.tokenLast4, status: r.status, lastCheckedAt: r.lastCheckedAt,
      lastError: r.lastError, driverCount: r.driverCount,
      carrier: { id: r.carrier.id, legalName: r.carrier.legalName, usdotNumber: r.carrier.usdotNumber, mcNumber: r.carrier.mcNumber },
    }));
    return Response.json({ setup, connections }, noStore);
  } catch (e) {
    return Response.json({ setup, connections: [], error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const blocked = guard();
  if (blocked) return Response.json({ error: blocked }, { status: 409 });
  const b = (await request.json().catch(() => ({}))) as { legalName?: string; usdotNumber?: string; mcNumber?: string; token?: string };
  const legalName = b.legalName?.trim(), usdot = b.usdotNumber?.replace(/\D/g, ""), token = b.token?.trim();
  if (!legalName || !usdot || !token) return Response.json({ error: "Carrier name, USDOT number and token are required." }, { status: 400 });

  const result = await test(token);
  const organizationId = await defaultOrgId();
  const carrier = await db().carrier.upsert({
    where: { organizationId_usdotNumber: { organizationId, usdotNumber: usdot } },
    update: { legalName, mcNumber: b.mcNumber?.trim() || undefined },
    create: { organizationId, legalName, usdotNumber: usdot, mcNumber: b.mcNumber?.trim() || null, status: "ACTIVE" },
  });
  const data = { tokenCiphertext: encrypt(token), tokenLast4: token.slice(-4), lastCheckedAt: new Date(), ...result };
  const conn = await db().eldConnection.upsert({
    where: { carrierId_provider: { carrierId: carrier.id, provider: "SAMSARA" } },
    update: data,
    create: { organizationId, carrierId: carrier.id, provider: "SAMSARA", ...data },
  });
  return Response.json({ id: conn.id, ...result }, { status: result.status === "OK" ? 201 : 200 });
}

export async function PATCH(request: Request) {
  const blocked = guard();
  if (blocked) return Response.json({ error: blocked }, { status: 409 });
  const id = new URL(request.url).searchParams.get("id");
  const conn = id ? await db().eldConnection.findUnique({ where: { id } }) : null;
  if (!conn) return Response.json({ error: "Connection not found" }, { status: 404 });
  const { decrypt } = await import("@/lib/crypto");
  const result = await test(decrypt(conn.tokenCiphertext));
  await db().eldConnection.update({ where: { id: conn.id }, data: { ...result, lastCheckedAt: new Date() } });
  return Response.json(result);
}

export async function DELETE(request: Request) {
  const blocked = guard();
  if (blocked) return Response.json({ error: blocked }, { status: 409 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "id is required" }, { status: 400 });
  await db().eldConnection.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
