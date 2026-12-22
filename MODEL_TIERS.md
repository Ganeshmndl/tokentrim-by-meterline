# Model Tiers

Tier labels: 3 = Frontier, 2 = Strong, 1 = Efficient, 0 = Not recommended.

| Model | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---:|---:|---:|---:|---:|---:|
| gpt-6.3-astra | 3 | 3 | 3 | 3 | 3 | 3 |
| gpt-6.2-sol | 2 | 2 | 2 | 2 | 2 | 2 |
| gpt-6-luna | 1 | 1 | 1 | 1 | 1 | 0 |
| claude-fable-5-2 | 3 | 3 | 3 | 3 | 3 | 3 |
| claude-opus-5-6 | 3 | 3 | 3 | 3 | 3 | 3 |
| claude-haiku-5-5 | 1 | 2 | 2 | 1 | 1 | 1 |
| gemini-4-carbon | 3 | 3 | 3 | 3 | 3 | 3 |
| gemini-helium | 2 | 2 | 2 | 2 | 2 | 2 |
| gemini-3.5-flash-lite | 1 | 2 | 1 | 1 | 1 | 1 |
| mistral-large-4 | 1 | 1 | 1 | 1 | 1 | 1 |
| mistral-small-2603 | 1 | 1 | 1 | 1 | 1 | 1 |
| ministral-3b-2512 | 1 | 1 | 1 | 1 | 1 | 0 |
| deepseek-flash | 2 | 2 | 2 | 2 | 2 | 2 |
| deepseek-v4-pro | 1 | 1 | 1 | 1 | 1 | 1 |
| meta-models/Muse-Spark-Open-816B-A42B | 2 | 2 | 2 | 2 | 2 | 2 |
| meta-models/Muse-Glimmer-30B | 1 | 1 | 1 | 1 | 1 | 1 |
| Qwen/Qwen3.5-9B | 1 | 1 | 1 | 1 | 1 | 1 |

## Benchmark evidence

- Artificial Analysis Astra: https://artificialanalysis.ai/models/gpt-6-3-astra — 61
- Artificial Analysis Sol: https://artificialanalysis.ai/models/gpt-6-2-sol — 54
- Artificial Analysis Luna: https://artificialanalysis.ai/models/gpt-6-luna — 24
- Artificial Analysis Fable: https://artificialanalysis.ai/models/claude-fable-5-2 — 62
- Artificial Analysis Opus 5.6: https://artificialanalysis.ai/models/claude-opus-5-6 — 65
- Artificial Analysis Haiku: https://artificialanalysis.ai/models/claude-haiku-5-5 — 34
- Artificial Analysis Carbon: https://artificialanalysis.ai/models/gemini-4-carbon — 55
- Artificial Analysis Helium: https://artificialanalysis.ai/models/gemini-helium — 55 xhigh, 50 default
- Artificial Analysis Mistral Large 4: https://artificialanalysis.ai/models/mistral-large-4 — 24
- Artificial Analysis DeepSeek Flash: https://artificialanalysis.ai/models/deepseek-flash — 38
- Artificial Analysis DeepSeek V4-Pro: https://artificialanalysis.ai/models/deepseek-v4-pro — 23 older index

Muse, Glimmer, and Qwen evidence links were not supplied in the verified prompt; tier assignments use the prompt's explicit catalog data.

Classification, summarisation, and RAG task cells are judgment calls: direct per-task benchmark evidence is UNVERIFIED.

## Judgment notes

- Mistral Large 4 is Efficient globally despite its flagship name because the stated AA Index is 24.
- DeepSeek Flash outscores and underprices DeepSeek V4-Pro.
- Claude Opus 5.6 outscores Fable at half price.
- Routing easy shares are fixed assumptions: classification 80%, summarisation 60%, chat 50%, RAG 40%, code 30%, and agentic 20%.
- Routing reasons: easy tasks are more suitable for lower-cost models and conservative shares keep a larger share on the current model for more complex work.
- Effort settings affect benchmark scores; scores are not adjusted beyond the supplied index values.
