import "server-only";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

/** AES-256-GCM. Key = scrypt(OMOS_ENCRYPTION_KEY). Format: v1.<iv>.<tag>.<data> (base64url). */
const secret = process.env.OMOS_ENCRYPTION_KEY;
export const encryptionConfigured = Boolean(secret && secret.length >= 16);
const key = () => {
  if (!encryptionConfigured) throw new Error("OMOS_ENCRYPTION_KEY is missing or shorter than 16 characters");
  return scryptSync(secret!, "om-os/eld-tokens", 32);
};

export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64url"), c.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

export function decrypt(token: string): string {
  const [v, iv, tag, data] = token.split(".");
  if (v !== "v1") throw new Error("Unknown ciphertext version");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
}
