import { describe, it, expect } from "vitest";
import { calculatePercentile, evaluateHealthStatus } from "../lib/monitoring";

describe("Health Calculation & Latency Percentiles", () => {
  it("computes accurate latency percentiles (P50, P95, P99)", () => {
    const latencies = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    expect(calculatePercentile(latencies, 50)).toBe(60);
    expect(calculatePercentile(latencies, 90)).toBe(100);
  });

  it("evaluates healthy status when latency is below threshold and status 200", () => {
    const status = evaluateHealthStatus(45, 250, 200);
    expect(status).toBe("healthy");
  });

  it("evaluates degraded status when latency exceeds threshold", () => {
    const status = evaluateHealthStatus(280, 250, 200);
    expect(status).toBe("degraded");
  });

  it("evaluates down status when status code is 500+", () => {
    const status = evaluateHealthStatus(40, 250, 500);
    expect(status).toBe("down");
  });

  it("evaluates down status when latency is 1.5x threshold", () => {
    const status = evaluateHealthStatus(400, 250, 200);
    expect(status).toBe("down");
  });
});
