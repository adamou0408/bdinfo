// Spec: specs/market-development-tool/spec.md — Security Requirements
// Task: specs/market-development-tool/tasks.md — Task 2

import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
// Dev fallback only: a random per-process key means data encrypted before a restart
// can no longer be decrypted, so production refuses to run without ENCRYPTION_KEY.
const DEV_KEY = crypto.randomBytes(32);

function getKey(): Buffer {
  const raw = process.env.ENCRYPTION_KEY;
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ENCRYPTION_KEY is required in production");
    }
    return DEV_KEY;
  }
  // 64 hex chars = a raw 32-byte key; anything else (e.g. a host-generated secret) is hashed to 32 bytes.
  return /^[0-9a-fA-F]{64}$/.test(raw)
    ? Buffer.from(raw, "hex")
    : crypto.createHash("sha256").update(raw).digest();
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
  const [ivHex, authTagHex, encrypted] = encryptedText.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export function encryptContactInfo(contactInfo: Record<string, unknown>): string {
  return encrypt(JSON.stringify(contactInfo));
}

export function decryptContactInfo(encrypted: string): Record<string, unknown> {
  return JSON.parse(decrypt(encrypted));
}

/**
 * Keyed one-way hash for values we must look up but store encrypted (email) or never store (IP).
 * Same key as encryption, so it cannot be reversed or precomputed without ENCRYPTION_KEY.
 */
export function lookupHash(value: string): string {
  return crypto.createHmac("sha256", getKey()).update(value).digest("hex");
}
