# Pricing Sources

Checked 2026-12-22. Prices are per 1M tokens unless noted; this catalog uses only the verified values below.

## OpenAI

Official pricing: https://developers.openai.com/api/docs/pricing

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| gpt-6.3-astra | $8 | $40 | $0.40 | $10 | 50% |
| gpt-6.2-sol | $2 | $10 | $0.10 | $2.50 | 50% |
| gpt-6-luna | $0.10 | $0.50 | $0.01 | $0.125 | 50% |

OpenAI cache-write defaults use 30-minute retention.

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| claude-fable-5-2 | $8 | $40 | $0.20 | $10 | 50% |
| claude-opus-5-6 | $4 | $20 | $0.20 | $5 | 50% |
| claude-haiku-5-5 | $0.10 | $0.50 | $0.01 | $0.125 | 50% |

Anthropic cache-write defaults use 5-minute TTL. Claude Haiku 5.5 is priced at the <=100K prompt tier.

## Google Gemini

Official pricing: https://aistudio.google.com/docs/pricing?hl=id  
Optimization: https://aistudio.google.com/docs/optimization

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| gemini-4-carbon | $4 | $20 | $0.20 | $0 | 50% |
| gemini-helium | $1.50 | $7.50 | $0.075 | $0 | 50% |
| gemini-3.5-flash-lite | $0.30 | $2.50 | $0.03 | $0 | 50% |

Gemini caching is implicit/best-effort.

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing  
Batch processing: https://docs.mistral.ai/inference/batch-processing

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| mistral-large-4 | $0.70 | $2.10 | $0.07 | Not listed | 50% |
| mistral-small-2603 | $0.15 | $0.60 | Not listed | Not listed | 50% |
| ministral-3b-2512 | $0.10 | $0.10 | Not listed | Not listed | 50% |

Mistral Small 2603 and Ministral 3B 2512 have no listed cache price, so caching savings are zero.

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing/

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| deepseek-flash | $0.15 | $0.60 | $0.003 | $0 | No verified discount |
| deepseek-v4-pro | $0.66 | $1.98 | $0.022 | $0 | No verified discount |

DeepSeek peak hours cost 2x off-peak prices. Peak is 01:00-04:00 and 06:00-10:00 UTC Monday-Friday. The catalog uses off-peak base prices only.

## Together AI

Official serverless models: https://docs.together.ai/docs/serverless/models  
Official batch overview: https://docs.together.ai/docs/inference/batch/overview

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| meta-models/Muse-Spark-Open-816B-A42B | $1.25 | $4.25 | $0.15 | $0 | No discount |
| meta-models/Muse-Glimmer-30B | $0.35 | $1.50 | $0.04 | $0 | No discount |
| Qwen/Qwen3.5-9B | $0.17 | $0.25 | Not listed | Not listed | No discount |

Together chat batch discounts are not offered.

## Honest gaps and exclusions

- Groq Llama is Contact Sales: https://console.groq.com/docs/models
- Together's Llama serverless offering is deprecated. The open-weight trio used here is Muse Spark Open, Muse Glimmer 30B, and Qwen3.5-9B.
- DeepSeek has only the two API models above and no verified batch discount.
- Excluded fourth tiers: OpenAI Terra, Anthropic Sonnet 5.6, and Gemini Neon.
- Mistral 5 Flash and Mistral Nano are excluded as Public Preview.
