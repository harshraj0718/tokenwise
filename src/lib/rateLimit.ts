import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

type MemoryBucket = {
  dayKey: string;
  dailyCostUsd: number;
  hitsByIp: Map<string, number[]>;
};

const memoryStore: MemoryBucket = {
  dayKey: new Date().toISOString().slice(0, 10),
  dailyCostUsd: 0,
  hitsByIp: new Map(),
};

const DAILY_CAP_USD = 5.0;
const INTAKE_MAX_PER_HOUR = 5;

/** Hash the caller IP address for anonymous rate-limit accounting. */
export function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  const ip = forwarded || realIp || "local";
  return createHash("sha256").update(ip).digest("hex");
}

/** Enforce a per-IP hourly limit and $5/day UTC spend ceiling in memory when DB is absent. */
export function allowInMemoryIntake(ipHash: string, costUsd: number, now = Date.now()): boolean {
  const currentDay = new Date(now).toISOString().slice(0, 10);
  if (memoryStore.dayKey !== currentDay) {
    memoryStore.dayKey = currentDay;
    memoryStore.dailyCostUsd = 0;
    memoryStore.hitsByIp.clear();
  }

  if (memoryStore.dailyCostUsd + costUsd > DAILY_CAP_USD) {
    return false;
  }

  const oneHourAgo = now - 60 * 60 * 1000;
  const recent = (memoryStore.hitsByIp.get(ipHash) ?? []).filter((ts) => ts > oneHourAgo);
  if (recent.length >= INTAKE_MAX_PER_HOUR) {
    memoryStore.hitsByIp.set(ipHash, recent);
    return false;
  }

  recent.push(now);
  memoryStore.hitsByIp.set(ipHash, recent);
  memoryStore.dailyCostUsd += costUsd;
  return true;
}

/** Reset in-memory limiter state (for deterministic unit tests). */
export function resetInMemoryIntake(): void {
  memoryStore.dayKey = new Date().toISOString().slice(0, 10);
  memoryStore.dailyCostUsd = 0;
  memoryStore.hitsByIp.clear();
}
