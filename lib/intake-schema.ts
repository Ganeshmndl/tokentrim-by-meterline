import { z } from "zod";
import { MODEL_CATALOG } from "./models";
import { providers, taskTypes, qualityRequirements } from "./workload-schema";

export const intakeRequestSchema = z.object({
  text: z.string().trim().min(1, "Describe the workload you want to extract.")
    .max(2000, "Keep the description to 2,000 characters or fewer."),
});

const modelIds = new Set(MODEL_CATALOG.map((model) => model.id));

export const intakeWorkloadSchema = z.object({
  provider: z.enum(providers),
  model: z.string().refine((value) => modelIds.has(value), "Unknown model ID."),
  requestsPerMonth: z.number().int().min(1),
  averageInputTokens: z.number().int().min(0),
  averageOutputTokens: z.number().int().min(0),
  taskType: z.enum(taskTypes),
  qualityRequirement: z.enum(qualityRequirements),
  repeatedPrefixShare: z.number().int().min(0).max(100),
  batchableShare: z.number().int().min(0).max(100),
  inferredFields: z.array(z.string()).max(20),
});

export const intakeOutputSchema = z.object({
  workloads: z.array(intakeWorkloadSchema).min(1).max(10),
});

export type IntakeOutput = z.infer<typeof intakeOutputSchema>;
export type IntakeWorkload = z.infer<typeof intakeWorkloadSchema>;
