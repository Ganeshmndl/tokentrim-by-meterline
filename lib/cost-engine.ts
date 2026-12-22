import { MODEL_CATALOG, type Model, type QualityRequirement, type TaskType } from "./models";

export type CostInput = {
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchableShare: number;
};

export type CostSegment = {
  modelId: string;
  share: number;
  postCachingCost: number;
  batchSaving: number;
};

export type CostResult = {
  currentMonthlyCost: number;
  modelChangeSaving: number;
  cachingSaving: number;
  batchSaving: number;
  organicOptimisedMonthlyCost: number;
  withMeterlineMonthlyCost: number;
  headlineMonthlySaving: number;
  annualHeadlineSaving: number;
  alreadyEfficient: boolean;
  chosenPath: "downgrade" | "routing" | "none";
  segmentsUsed: CostSegment[];
  topCheapest: Array<{ id: string; monthlyCost: number; tier: 0 | 1 | 2 | 3 }>;
};

export type MultiLineCostResult = {
  currentMonthlyCost: number;
  organicOptimisedMonthlyCost: number;
  headlineMonthlySaving: number;
  annualHeadlineSaving: number;
  withMeterlineMonthlyCost: number;
  withMeterlineAnnualCost: number;
};

const EASY_SHARE: Record<TaskType, number> = {
  classification: 0.8,
  summarisation: 0.6,
  chat: 0.5,
  rag: 0.4,
  code: 0.3,
  agentic: 0.2,
};

function requiredTier(requirement: QualityRequirement): 1 | 2 | 3 {
  if (requirement === "frontier") return 3;
  if (requirement === "good-enough") return 2;
  return 1;
}

function baseCost(model: Model, requests: number, inputTokens: number, outputTokens: number): number {
  return requests * (inputTokens * model.inputPer1M + outputTokens * model.outputPer1M) / 1_000_000;
}

function cheapestForTask(
  catalog: readonly Model[],
  task: TaskType,
  minimumTier: 1 | 2 | 3,
  requests: number,
  inputTokens: number,
  outputTokens: number,
): Model | undefined {
  return catalog
    .filter((model) => model.tierByTask[task] >= minimumTier)
    .sort((left, right) =>
      baseCost(left, requests, inputTokens, outputTokens) -
      baseCost(right, requests, inputTokens, outputTokens),
    )[0];
}

export function calculateCost(
  input: CostInput,
  catalog: readonly Model[] = MODEL_CATALOG,
): CostResult {
  const current = catalog.find((model) => model.id === input.modelId);
  if (!current) throw new Error(`Unknown model: ${input.modelId}`);

  const requests = input.requestsPerMonth;
  const inputTokens = input.avgInputTokens;
  const outputTokens = input.avgOutputTokens;
  const P = input.repeatedPrefixShare;
  const B = input.batchableShare;
  const currentCost = baseCost(current, requests, inputTokens, outputTokens);

  const minimumTier = requiredTier(input.qualityRequirement);
  const fullDowngrade = cheapestForTask(catalog, input.taskType, minimumTier, requests, inputTokens, outputTokens);
  const downgradeCost = fullDowngrade ? baseCost(fullDowngrade, requests, inputTokens, outputTokens) : Number.POSITIVE_INFINITY;

  let segments: Array<{ model: Model; share: number }> = [{ model: current, share: 1 }];
  let chosenPath: "downgrade" | "routing" | "none" = "none";
  let modelChangeCost = currentCost;

  if (Number.isFinite(downgradeCost) && downgradeCost < currentCost) {
    segments = [{ model: fullDowngrade as Model, share: 1 }];
    chosenPath = "downgrade";
    modelChangeCost = downgradeCost;
  }

  if (input.qualityRequirement !== "frontier") {
    const easyModel = cheapestForTask(catalog, input.taskType, 1, requests, inputTokens, outputTokens);
    if (easyModel) {
      const easyShare = EASY_SHARE[input.taskType];
      const routingCost =
        baseCost(easyModel, requests * easyShare, inputTokens, outputTokens) +
        baseCost(current, requests * (1 - easyShare), inputTokens, outputTokens);
      if (routingCost < modelChangeCost) {
        segments = [
          { model: easyModel, share: easyShare },
          { model: current, share: 1 - easyShare },
        ];
        chosenPath = "routing";
        modelChangeCost = routingCost;
      }
    }
  }

  const modelChangeSaving = Math.max(0, currentCost - modelChangeCost);
  if (modelChangeSaving <= 0) chosenPath = "none";

  let cachingSaving = 0;
  let batchSaving = 0;
  const resultSegments: CostSegment[] = [];

  for (const segment of segments) {
    const segmentBaseCost = baseCost(
      segment.model,
      requests * segment.share,
      inputTokens,
      outputTokens,
    );

    let postCachingCost = segmentBaseCost;
    if (segment.model.cacheReadPer1M !== null) {
      postCachingCost =
        requests * segment.share *
        (
          (1 - P) * inputTokens * segment.model.inputPer1M +
          P * inputTokens * segment.model.cacheReadPer1M +
          P * inputTokens * (segment.model.cacheWritePer1M ?? segment.model.inputPer1M) / 100
        ) / 1_000_000 +
        requests * segment.share * outputTokens * segment.model.outputPer1M / 1_000_000;
    }

    const segmentCachingSaving =
      segment.model.cacheReadPer1M === null
        ? 0
        : Math.max(0, segmentBaseCost - postCachingCost);
    cachingSaving += segmentCachingSaving;

    const segmentBatchSaving = postCachingCost * B * segment.model.batchDiscount;
    batchSaving += segmentBatchSaving;
    resultSegments.push({
      modelId: segment.model.id,
      share: segment.share,
      postCachingCost: postCachingCost - segmentBatchSaving,
      batchSaving: segmentBatchSaving,
    });
  }

  const organicOptimisedMonthlyCost =
    resultSegments.reduce((sum, segment) => sum + segment.postCachingCost, 0);

  const tierOrder = requiredTier(input.qualityRequirement);
  const topCheapest = catalog
    .filter((model) => model.tierByTask[input.taskType] >= tierOrder)
    .map((model) => ({
      id: model.id,
      monthlyCost: baseCost(model, requests, inputTokens, outputTokens),
      tier: model.tierByTask[input.taskType],
    }))
    .sort((left, right) => left.monthlyCost - right.monthlyCost)
    .slice(0, 3);

  const headlineMonthlySaving = Math.max(0, currentCost - organicOptimisedMonthlyCost);
  return {
    currentMonthlyCost: currentCost,
    modelChangeSaving,
    cachingSaving,
    batchSaving,
    organicOptimisedMonthlyCost,
    withMeterlineMonthlyCost: organicOptimisedMonthlyCost * 0.80,
    headlineMonthlySaving,
    annualHeadlineSaving: headlineMonthlySaving * 12,
    alreadyEfficient: modelChangeSaving <= 0,
    chosenPath,
    segmentsUsed: resultSegments,
    topCheapest,
  };
}

export function totalCosts(lines: CostInput[], catalog: readonly Model[] = MODEL_CATALOG): MultiLineCostResult {
  const totals = lines.reduce(
    (sum, line) => {
      const result = calculateCost(line, catalog);
      sum.current += result.currentMonthlyCost;
      sum.organic += result.organicOptimisedMonthlyCost;
      sum.withMeterline += result.withMeterlineMonthlyCost;
      return sum;
    },
    { current: 0, organic: 0, withMeterline: 0 },
  );
  const headlineMonthlySaving = totals.current - totals.organic;
  return {
    currentMonthlyCost: totals.current,
    organicOptimisedMonthlyCost: totals.organic,
    headlineMonthlySaving,
    annualHeadlineSaving: headlineMonthlySaving * 12,
    withMeterlineMonthlyCost: totals.withMeterline,
    withMeterlineAnnualCost: totals.withMeterline * 12,
  };
}
