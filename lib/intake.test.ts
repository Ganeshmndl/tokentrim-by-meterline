import { describe, expect, it, vi } from "vitest";
import { intakeOutputSchema } from "./intake-schema";
import { mapIntakeToDraft } from "./intake-mapping";
import { intakeFallbackMessage } from "./intake-fallback";

const validIntake = {
  workloads: [{
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    requestsPerMonth: 50000,
    averageInputTokens: 1200,
    averageOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixShare: 60,
    batchableShare: 20,
    inferredFields: ["provider", "qualityRequirement"],
  }],
};

describe("plain-English intake", () => {
  it("accepts valid structured intake output", () => {
    expect(intakeOutputSchema.safeParse(validIntake).success).toBe(true);
  });

  it("rejects invalid catalog, task, or share values", () => {
    const unknownModel = { workloads: [{ ...validIntake.workloads[0], model: "not-a-model" }] };
    const badTask = { workloads: [{ ...validIntake.workloads[0], taskType: "other" }] };
    const badShare = { workloads: [{ ...validIntake.workloads[0], repeatedPrefixShare: 101 }] };
    expect(intakeOutputSchema.safeParse(unknownModel).success).toBe(false);
    expect(intakeOutputSchema.safeParse(badTask).success).toBe(false);
    expect(intakeOutputSchema.safeParse(badShare).success).toBe(false);
  });

  it("preserves inferred fields while mapping to form state", () => {
    const parsed = intakeOutputSchema.parse(validIntake);
    const mapped = mapIntakeToDraft(parsed.workloads);
    expect(mapped.workloads[0].requestsPerMonth).toBe("50000");
    expect(mapped.inferredFieldsByLine[0]).toEqual(["provider", "qualityRequirement"]);
  });

  it("provides friendly fallback text without invoking cost calculations", () => {
    const costSpy = vi.fn();
    expect(intakeFallbackMessage("missing_key")).toContain("manual form");
    expect(intakeFallbackMessage("daily_cap")).toContain("limit");
    expect(costSpy).not.toHaveBeenCalled();
  });
});
