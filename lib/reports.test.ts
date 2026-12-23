import { describe, expect, it } from "vitest";
import { createReportSnapshot, getPublicReport, isLowSavings } from "./reports";
import type { WorkloadLine } from "./workload-schema";

const workload: WorkloadLine = {
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requestsPerMonth: 50000,
  averageInputTokens: 1200,
  averageOutputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 60,
  batchableShare: 20,
};

describe("report snapshots", () => {
  it("strips private lead fields from a public report object", () => {
    const snapshot = createReportSnapshot([workload], "2026-12-23T00:00:00.000Z");
    const publicReport = getPublicReport({
      id: "report-id",
      created_at: "2026-12-23T00:00:00.000Z",
      workload: snapshot.workload,
      result: snapshot,
      email: "private@example.com",
      company_name: "Private Co",
      role: "Private",
      spend_band: "Private",
    } as never);

    expect(JSON.stringify(publicReport)).not.toContain("private@example.com");
    expect(publicReport).not.toHaveProperty("email");
  });

  it("recomputes the server snapshot instead of accepting browser totals", () => {
    const snapshot = createReportSnapshot([workload]);
    expect(snapshot.result.currentMonthlyCost).toBeCloseTo(1280, 8);
    expect(snapshot.result.organicOptimisedMonthlyCost).toBeCloseTo(15.71, 2);
  });

  it("detects low-savings reports honestly", () => {
    expect(isLowSavings({ headlineMonthlySaving: 49 } as never)).toBe(true);
  });

  it("keeps organic lever display values reconcilable with total savings", () => {
    const snapshot = createReportSnapshot([workload]);
    const sum = snapshot.lines.reduce(
      (total, line) =>
        total +
        line.result.modelChangeSaving +
        line.result.cachingSaving +
        line.result.batchSaving,
      0,
    );
    expect(sum).toBeCloseTo(snapshot.result.headlineMonthlySaving, 8);
  });
});
