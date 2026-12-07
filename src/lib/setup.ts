import "server-only";
import { encryptionConfigured } from "./crypto";
import { dbConfigured } from "./db";

/** What is configured in Vercel → Settings → Environment Variables. Never exposes values. */
export function setupStatus() {
  return {
    database: dbConfigured,
    login: Boolean(process.env.OMOS_PASSWORD),
    encryptionKey: encryptionConfigured,
    envToken: Boolean(process.env.SAMSARA_API_TOKEN),
  };
}
