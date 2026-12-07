import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
export const dbConfigured = Boolean(url);

const g = globalThis as unknown as { prisma?: PrismaClient };

export function db(): PrismaClient {
  if (!url) throw new Error("Database is not connected (DATABASE_URL missing)");
  g.prisma ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  return g.prisma;
}

/** Single-tenant for now: every record belongs to the "default" organization. */
export async function defaultOrgId(): Promise<string> {
  const org = await db().organization.upsert({ where: { slug: "default" }, update: {}, create: { slug: "default", name: "OM Department" } });
  return org.id;
}
