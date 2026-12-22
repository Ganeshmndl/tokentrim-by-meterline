import { z } from "zod";

export const providers = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Together",
] as const;

export const taskTypes = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const qualityRequirements = [
  "frontier",
  "good-enough",
  "cheapest",
] as const;

export const workloadDraftLineSchema = z.object({
  provider: z.string(),
  model: z.string(),
  requestsPerMonth: z.string(),
  averageInputTokens: z.string(),
  averageOutputTokens: z.string(),
  taskType: z.string(),
  qualityRequirement: z.string(),
  repeatedPrefixShare: z.string(),
  batchableShare: z.string(),
});

export const workloadDraftFormSchema = z.object({
  workloads: z.array(workloadDraftLineSchema).min(1),
});

function integerField(minimum: number, label: string) {
  return z.preprocess(
    (value: unknown) => (value === "" ? undefined : value),
    z.coerce
      .number({ error: `Enter ${label.toLowerCase()}.` })
      .int(`${label} must be a whole number.`)
      .min(minimum, `${label} must be at least ${minimum}.`),
  );
}

const shareField = z.preprocess(
  (value: unknown) => (value === "" ? undefined : value),
  z.coerce
    .number({ error: "Enter a whole-number percentage." })
    .int("Enter a whole-number percentage.")
    .min(0, "Share must be between 0 and 100.")
    .max(100, "Share must be between 0 and 100."),
);

export const workloadLineSchema = z.object({
  provider: z.enum(providers, { error: "Choose a provider." }),
  model: z.string().min(1, "Choose a model."),
  requestsPerMonth: integerField(1, "Requests per month"),
  averageInputTokens: integerField(0, "Average input tokens"),
  averageOutputTokens: integerField(0, "Average output tokens"),
  taskType: z.enum(taskTypes, { error: "Choose a task type." }),
  qualityRequirement: z.enum(qualityRequirements, {
    error: "Choose a quality requirement.",
  }),
  repeatedPrefixShare: shareField,
  batchableShare: shareField,
});

export const workloadFormSchema = z.object({
  workloads: z.array(workloadLineSchema).min(1, "Add at least one workload."),
});

export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type WorkloadDraft = z.infer<typeof workloadDraftLineSchema>;
