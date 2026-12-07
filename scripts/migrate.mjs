// Runs `prisma migrate deploy` during the Vercel build, only when a database is connected.
import { execSync } from "node:child_process";
if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} else {
  console.log("[migrate] No DATABASE_URL: skipping migrations (the app runs on demo data).");
}
