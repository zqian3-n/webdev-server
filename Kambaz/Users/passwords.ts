import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return ["scrypt", salt, hash].join(":");
}

export function verifyPassword(password: string, stored: string) {
  if (typeof password !== "string" || typeof stored !== "string") return false;
  if (!stored.startsWith("scrypt:")) {
    // Keep accounts imported from the course JSON usable; signin upgrades them.
    const supplied = Buffer.from(password);
    const original = Buffer.from(stored);
    return supplied.length === original.length && timingSafeEqual(supplied, original);
  }
  const [, salt, hash] = stored.split(":");
  if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) return false;
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}
