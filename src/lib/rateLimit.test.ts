import { beforeEach, describe, expect, it } from "vitest";
import { allowInMemoryIntake, resetInMemoryIntake } from "./rateLimit";

describe("in-memory intake rate limit and daily spend cap", () => {
  beforeEach(() => {
    resetInMemoryIntake();
  });

  it("limits a single IP hash to 5 intake requests per hour", () => {
    const t0 = Date.UTC(2026, 11, 17, 10, 0, 0);
    for (let i = 0; i < 5; i++) {
      expect(allowInMemoryIntake("ip-hash-1", 0.005, t0 + i * 1000)).toBe(true);
    }
    expect(allowInMemoryIntake("ip-hash-1", 0.005, t0 + 10_000)).toBe(false);
    // Different IP still allowed within daily budget
    expect(allowInMemoryIntake("ip-hash-2", 0.005, t0 + 10_000)).toBe(true);
  });

  it("enforces the $5/day global cap across all IPs and resets on a new UTC day", () => {
    const t0 = Date.UTC(2026, 11, 17, 12, 0, 0);
    expect(allowInMemoryIntake("ip-a", 4.995, t0)).toBe(true);
    // Exceeding $5.00 daily ceiling fails even for a fresh IP
    expect(allowInMemoryIntake("ip-b", 0.01, t0 + 1000)).toBe(false);

    const nextDay = Date.UTC(2026, 11, 18, 0, 0, 1);
    expect(allowInMemoryIntake("ip-b", 0.01, nextDay)).toBe(true);
  });
});
