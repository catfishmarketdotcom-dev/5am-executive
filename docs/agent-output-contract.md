# Agent AI output and provider-usage contract

## Structured output

Avery, Rhea and Nova request plain text from the configured AI model and include an explicit JSON contract in the prompt. They do not rely on the provider's structured-output mode: the captured gateway response for Rhea on 2026-12-03 was a bare array even though the consumer required an `opportunities` object envelope.

`src/lib/structured-output.ts` is the single validation boundary. It:

- accepts plain JSON, fenced JSON, and JSON surrounded by explanatory text;
- narrowly repairs trailing commas outside strings;
- supports explicitly documented transport adapters, such as wrapping Rhea's historical bare array in `opportunities` and Nova's bare array in `items`;
- applies the consumer's Zod schema after transport normalisation;
- rejects empty responses, unreadable JSON, unexpected structures and missing required fields with `EMPTY_RESPONSE`, `INVALID_JSON` or `SCHEMA_MISMATCH`;
- never includes raw model output in errors and never creates records to satisfy a schema.

Rhea's legacy transport adapter supplies `market_signal` only when the model omitted the category. Title, summary, source URL and score remain mandatory. Source URLs must still match a real search result before persistence. Malformed responses return `AI_OUTPUT_INVALID` with the safe normalisation code; transport/provider failures return `AI_FAILED`. No opportunity or mention is saved in either case.

## Provider usage

`src/lib/provider-usage.ts` records only privacy-safe counts:

- AI calls, input tokens and output tokens;
- search requests and result counts;
- provider-reported credits when the response actually contains them;
- cost status: `provider_reported`, `estimated`, or `unknown`.

The installed Firecrawl search response exposes `web`, `news` and `images`, but no documented per-search `creditsUsed`. Search cost therefore remains `unknown` unless a response explicitly supplies reliable usage. AI token counts are measured by the AI SDK; actual credit cost is available from AI Gateway request logs, not inferred by the app.

Usage is attached to `agent_executions.provider_usage` through the scope-checked `p4_record_execution_usage` RPC. Standalone Rhea and Nova runs use the native orchestrator, as brief-delegated runs already did. The older `estimated_cost` field remains a separate heuristic and is not provider-reported billing evidence.
