import "dotenv/config";
import { defineConfig } from "prisma/config";

// Vercel's Prisma Postgres sets DATABASE_URL (POSTGRES_URL as fallback).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "" },
});
