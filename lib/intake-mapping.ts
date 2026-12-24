import { type IntakeWorkload } from "./intake-schema";
import type { WorkloadDraft } from "./workload-schema";

export function mapIntakeToDraft(workloads: IntakeWorkload[]): {
  workloads: WorkloadDraft[];
  inferredFieldsByLine: string[][];
} {
  return {
    workloads: workloads.map((workload) => ({
      provider: workload.provider,
      model: workload.model,
      requestsPerMonth: String(workload.requestsPerMonth),
      averageInputTokens: String(workload.averageInputTokens),
      averageOutputTokens: String(workload.averageOutputTokens),
      taskType: workload.taskType,
      qualityRequirement: workload.qualityRequirement,
      repeatedPrefixShare: String(workload.repeatedPrefixShare),
      batchableShare: String(workload.batchableShare),
    })),
    inferredFieldsByLine: workloads.map((workload) => workload.inferredFields),
  };
}
