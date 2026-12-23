import { MODEL_CATALOG, type Model } from "./models";
import {
  calculateCost,
  totalCosts,
  type CostInput,
  type CostResult,
  type MultiLineCostResult,
} from "./cost-engine";
import type { WorkloadLine } from "./workload-schema";

export type ReportLine = {
  workload: WorkloadLine;
  result: CostResult;
  currentModel: Model;
};

export type ReportSnapshot = {
  version: 1;
  createdAt: string;
  pricingCheckedDate: "2026-12-22";
  workload: { workloads: WorkloadLine[] };
  result: MultiLineCostResult;
  lines: ReportLine[];
};

export type PublicReport = {
  id: string;
  created_at: string;
  workload: { workloads: WorkloadLine[] };
  result: ReportSnapshot;
};

export function workloadLinesToCostInputs(workloads: WorkloadLine[]): CostInput[] {
  return workloads.map((workload) => ({
    modelId: workload.model,
    requestsPerMonth: workload.requestsPerMonth,
    avgInputTokens: workload.averageInputTokens,
    avgOutputTokens: workload.averageOutputTokens,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    repeatedPrefixShare: workload.repeatedPrefixShare / 100,
    batchableShare: workload.batchableShare / 100,
  }));
}

export function createReportSnapshot(workloads: WorkloadLine[], createdAt = new Date().toISOString()): ReportSnapshot {
  const costInputs = workloadLinesToCostInputs(workloads);
  const result = totalCosts(costInputs);
  const lines = workloads.map((workload, index) => ({
    workload,
    result: calculateCost(costInputs[index]),
    currentModel: MODEL_CATALOG.find((model) => model.id === workload.model)!,
  }));

  return {
    version: 1,
    createdAt,
    pricingCheckedDate: "2026-12-22",
    workload: { workloads },
    result,
    lines,
  };
}

export function getPublicReport(row: {
  id: string;
  created_at: string;
  workload: unknown;
  result: unknown;
}): PublicReport {
  return {
    id: row.id,
    created_at: row.created_at,
    workload: row.workload as PublicReport["workload"],
    result: row.result as ReportSnapshot,
  };
}

export function isLowSavings(result: MultiLineCostResult): boolean {
  return result.headlineMonthlySaving < 50;
}
