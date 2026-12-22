export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type Tier = 0 | 1 | 2 | 3;
export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

export type Model = {
  id: string;
  provider: "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Together";
  displayName: string;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  cacheWritePer1M: number | null;
  batchDiscount: 0.5 | 0;
  tierByTask: Record<TaskType, Tier>;
};

const tier = (value: Tier): Record<TaskType, Tier> => ({
  chat: value,
  classification: value,
  summarisation: value,
  code: value,
  rag: value,
  agentic: value,
});

export const MODEL_CATALOG: readonly Model[] = [
  { id: "gpt-6.3-astra", provider: "OpenAI", displayName: "GPT-6.3 Astra", inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.40, cacheWritePer1M: 10, batchDiscount: 0.5, tierByTask: tier(3) },
  { id: "gpt-6.2-sol", provider: "OpenAI", displayName: "GPT-6.2 Sol", inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.10, cacheWritePer1M: 2.5, batchDiscount: 0.5, tierByTask: tier(2) },
  { id: "gpt-6-luna", provider: "OpenAI", displayName: "GPT-6 Luna", inputPer1M: 0.10, outputPer1M: 0.50, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 0 } },
  { id: "claude-fable-5-2", provider: "Anthropic", displayName: "Claude Fable 5.2", inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.20, cacheWritePer1M: 10, batchDiscount: 0.5, tierByTask: tier(3) },
  { id: "claude-opus-5-6", provider: "Anthropic", displayName: "Claude Opus 5.6", inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.20, cacheWritePer1M: 5, batchDiscount: 0.5, tierByTask: tier(3) },
  { id: "claude-haiku-5-5", provider: "Anthropic", displayName: "Claude Haiku 5.5", inputPer1M: 0.10, outputPer1M: 0.50, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5, tierByTask: { chat: 1, classification: 2, summarisation: 2, code: 1, rag: 1, agentic: 1 } },
  { id: "gemini-4-carbon", provider: "Google", displayName: "Gemini 4 Carbon", inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.20, cacheWritePer1M: 0, batchDiscount: 0.5, tierByTask: tier(3) },
  { id: "gemini-helium", provider: "Google", displayName: "Gemini Helium", inputPer1M: 1.50, outputPer1M: 7.50, cacheReadPer1M: 0.075, cacheWritePer1M: 0, batchDiscount: 0.5, tierByTask: tier(2) },
  { id: "gemini-3.5-flash-lite", provider: "Google", displayName: "Gemini 3.5 Flash Lite", inputPer1M: 0.30, outputPer1M: 2.50, cacheReadPer1M: 0.03, cacheWritePer1M: 0, batchDiscount: 0.5, tierByTask: { chat: 1, classification: 2, summarisation: 1, code: 1, rag: 1, agentic: 1 } },
  { id: "mistral-large-4", provider: "Mistral", displayName: "Mistral Large 4", inputPer1M: 0.70, outputPer1M: 2.10, cacheReadPer1M: 0.07, cacheWritePer1M: null, batchDiscount: 0.5, tierByTask: tier(1) },
  { id: "mistral-small-2603", provider: "Mistral", displayName: "Mistral Small 2603", inputPer1M: 0.15, outputPer1M: 0.60, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, tierByTask: tier(1) },
  { id: "ministral-3b-2512", provider: "Mistral", displayName: "Ministral 3B 2512", inputPer1M: 0.10, outputPer1M: 0.10, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, tierByTask: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 0 } },
  { id: "deepseek-flash", provider: "DeepSeek", displayName: "DeepSeek Flash", inputPer1M: 0.15, outputPer1M: 0.60, cacheReadPer1M: 0.003, cacheWritePer1M: 0, batchDiscount: 0, tierByTask: tier(2) },
  { id: "deepseek-v4-pro", provider: "DeepSeek", displayName: "DeepSeek V4 Pro", inputPer1M: 0.66, outputPer1M: 1.98, cacheReadPer1M: 0.022, cacheWritePer1M: 0, batchDiscount: 0, tierByTask: tier(1) },
  { id: "meta-models/Muse-Spark-Open-816B-A42B", provider: "Together", displayName: "Muse Spark Open 816B A42B", inputPer1M: 1.25, outputPer1M: 4.25, cacheReadPer1M: 0.15, cacheWritePer1M: 0, batchDiscount: 0, tierByTask: tier(2) },
  { id: "meta-models/Muse-Glimmer-30B", provider: "Together", displayName: "Muse Glimmer 30B", inputPer1M: 0.35, outputPer1M: 1.50, cacheReadPer1M: 0.04, cacheWritePer1M: 0, batchDiscount: 0, tierByTask: tier(1) },
  { id: "Qwen/Qwen3.5-9B", provider: "Together", displayName: "Qwen3.5 9B", inputPer1M: 0.17, outputPer1M: 0.25, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0, tierByTask: tier(1) },
];
