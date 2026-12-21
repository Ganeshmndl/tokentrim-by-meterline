import { describe, expect, it } from "vitest";
import {
  workloadDraftFormSchema,
  workloadFormSchema,
} from "./workload-schema";

const validWorkload = {
  provider: "OpenAI",
  model: "GPT-4o",
  requestsPerMonth: "50000",
  averageInputTokens: "1200",
  averageOutputTokens: "400",
  taskType: "Chat",
  qualityRequirement: "Good enough is fine",
  repeatedPrefixShare: "0",
  batchableShare: "100",
};

describe("workloadFormSchema", () => {
  it("allows incomplete draft values to be saved and restored", () => {
    const result = workloadDraftFormSchema.safeParse({
      workloads: [
        {
          ...validWorkload,
          model: "",
          requestsPerMonth: "",
          averageInputTokens: "",
          averageOutputTokens: "",
          taskType: "",
          qualityRequirement: "",
          repeatedPrefixShare: "",
          batchableShare: "",
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("accepts valid workload values and share endpoints", () => {
    const result = workloadFormSchema.safeParse({
      workloads: [validWorkload],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads[0].requestsPerMonth).toBe(50000);
      expect(result.data.workloads[0].repeatedPrefixShare).toBe(0);
      expect(result.data.workloads[0].batchableShare).toBe(100);
    }
  });

  it.each([
    ["repeatedPrefixShare", "-1"],
    ["repeatedPrefixShare", "101"],
    ["batchableShare", "-1"],
    ["batchableShare", "101"],
  ])("rejects %s of %s", (shareField, shareValue) => {
      const result = workloadFormSchema.safeParse({
        workloads: [{ ...validWorkload, [shareField]: shareValue }],
      });

      expect(result.success).toBe(false);
    });

  it("rejects a blank required number instead of treating it as zero", () => {
    const result = workloadFormSchema.safeParse({
      workloads: [{ ...validWorkload, requestsPerMonth: "" }],
    });

    expect(result.success).toBe(false);
  });

  it("requires at least one workload", () => {
    const result = workloadFormSchema.safeParse({ workloads: [] });

    expect(result.success).toBe(false);
  });
});
