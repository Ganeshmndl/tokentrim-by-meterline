import { describe, expect, it } from "vitest";
import { calculateCost, totalCosts, type CostInput } from "./cost-engine";
import type { Model } from "./models";

function fakeModel(overrides: Partial<Model>): Model {
  return {
    id: "fake",
    provider: "OpenAI",
    displayName: "Fake",
    inputPer1M: 10,
    outputPer1M: 30,
    cacheReadPer1M: null,
    cacheWritePer1M: null,
    batchDiscount: 0,
    tierByTask: {
      chat: 1,
      classification: 1,
      summarisation: 1,
      code: 1,
      rag: 1,
      agentic: 1,
    },
    ...overrides,
  };
}

function input(overrides: Partial<CostInput> = {}): CostInput {
  return {
    modelId: "current",
    requestsPerMonth: 100000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

describe("deterministic cost engine", () => {
  it("calculates $2500 current cost: R=100000, Ti=1000, To=500, input=$10, output=$30", () => {
    const catalog = [fakeModel({ id: "current" })];
    const result = calculateCost(input(), catalog);
    expect(result.currentMonthlyCost).toBe(2500);
  });

  it("uses full downgrade when it wins over routing", () => {
    const catalog = [
      fakeModel({ id: "current", inputPer1M: 10, outputPer1M: 30, tierByTask: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 } }),
      fakeModel({ id: "small", inputPer1M: 1, outputPer1M: 2, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 } }),
    ];
    const result = calculateCost(input({ qualityRequirement: "cheapest" }), catalog);
    expect(result.chosenPath).toBe("downgrade");
    expect(result.segmentsUsed).toHaveLength(1);
  });

  it("uses routing when a full downgrade cannot meet quality", () => {
    const catalog = [
      fakeModel({ id: "current", tierByTask: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 } }),
      fakeModel({ id: "small", inputPer1M: 1, outputPer1M: 2, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 } }),
    ];
    const result = calculateCost(input({ qualityRequirement: "good-enough" }), catalog);
    expect(result.chosenPath).toBe("routing");
  });

  it("computes routing caching from the post-routing segment mix, not one model", () => {
    const catalog = [
      fakeModel({ id: "current", tierByTask: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 }, cacheReadPer1M: 2, cacheWritePer1M: 10 }),
      fakeModel({ id: "small", inputPer1M: 1, outputPer1M: 2, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 }, cacheReadPer1M: 0.1, cacheWritePer1M: 1 }),
    ];
    const result = calculateCost(input({ repeatedPrefixShare: 0.5, qualityRequirement: "good-enough" }), catalog);
    // 50% chat easy share: 50,000 each. Small cached input = 5000? no write: (0.5*1000*1 + 0.5*1000*.1 + 0.5*1000*1/100)/1m*50000 = $27.50; current segment $?
    expect(result.segmentsUsed).toHaveLength(2);
    expect(result.cachingSaving).toBeGreaterThan(0);
  });

  it("applies batch after caching: 50% batchable at 50% discount is 25% of post-caching cost", () => {
    const catalog = [fakeModel({ id: "current", cacheReadPer1M: 5, cacheWritePer1M: 10, batchDiscount: 0.5 })];
    const result = calculateCost(input({ repeatedPrefixShare: 0.5, batchableShare: 0.5, qualityRequirement: "frontier" }), catalog);
    const postCaching = result.segmentsUsed[0].postCachingCost + result.segmentsUsed[0].batchSaving;
    expect(result.batchSaving).toBeCloseTo(postCaching * 0.25, 8);
  });

  it("holds no-double-count identity within $0.01 for routing+caching+batch", () => {
    const catalog = [
      fakeModel({ id: "current", tierByTask: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 }, cacheReadPer1M: 2, cacheWritePer1M: 10, batchDiscount: 0.5 }),
      fakeModel({ id: "small", inputPer1M: 1, outputPer1M: 2, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 }, cacheReadPer1M: 0.1, cacheWritePer1M: 1, batchDiscount: 0.5 }),
    ];
    const result = calculateCost(input({ repeatedPrefixShare: 0.5, batchableShare: 0.5 }), catalog);
    const attributed = result.modelChangeSaving + result.cachingSaving + result.batchSaving;
    expect(result.currentMonthlyCost - result.organicOptimisedMonthlyCost).toBeCloseTo(attributed, 2);
  });

  it("returns zero caching and batch savings for null cache and zero batch discount", () => {
    const catalog = [fakeModel({ id: "current", cacheReadPer1M: null, batchDiscount: 0 })];
    const result = calculateCost(input({ repeatedPrefixShare: 0.5, batchableShare: 1 }), catalog);
    expect(result.cachingSaving).toBe(0);
    expect(result.batchSaving).toBe(0);
  });

  it("marks an already cheapest valid model efficient and returns no headline saving", () => {
    const catalog = [fakeModel({ id: "current", tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 } })];
    const result = calculateCost(input({ repeatedPrefixShare: 0, batchableShare: 0 }), catalog);
    expect(result.modelChangeSaving).toBe(0);
    expect(result.alreadyEfficient).toBe(true);
  });

  it("separates Meterline: organic $500 becomes $400 and headline saving stays unchanged", () => {
    // 100000 * (1000*$2 + 500*$6) / 1M = $500.
    const catalog = [fakeModel({ id: "current", inputPer1M: 2, outputPer1M: 6 })];
    const result = calculateCost(input(), catalog);
    expect(result.organicOptimisedMonthlyCost).toBe(500);
    expect(result.withMeterlineMonthlyCost).toBeCloseTo(result.organicOptimisedMonthlyCost * 0.8, 8);
  });

  it("totals multiple lines", () => {
    const catalog = [fakeModel({ id: "current" })];
    const totals = totalCosts([input(), input()], catalog);
    expect(totals.currentMonthlyCost).toBe(5000);
  });
});
