# 003: LLM providers behind one interface

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

The coach started on one model vendor. Users then asked to use the key they already had, which meant OpenAI, Anthropic, Google Gemini and OpenRouter. Each vendor SDK streams differently, reports token usage differently, and has its own way to force structured output. Putting those differences in the coach service would have made every coach feature vendor-aware.

## Decision

The coach talks to one interface, `CoachLlmProvider`, with two operations:

- `streamCompletion(messages, model)` yields the same chunk shape for every vendor: a text delta, a done flag, and token usage on the last chunk.
- `extractStructured({ messages, model, schemaName, schema, maxTokens? })` returns parsed JSON that matches a schema, plus token usage.

There is one implementation per vendor. A factory picks the implementation and resolves the model for the user's provider. Vendor SDKs are imported only inside the provider files.

Providers must not log messages or raw model output.

## Consequences

- Adding a vendor is one new file and one entry in the factory. Gemini and OpenRouter were added this way.
- The coach service can be tested against a fake provider, without network calls.
- The interface can only offer what every vendor can do. Vendor-specific features stay out unless they can be expressed for all four.
- Vendor differences still leak now and then. Anthropic requires a token ceiling on every request and the others do not, so `maxTokens` was added to the interface as an optional field after long note summaries were cut off mid-answer.

## In the code

- `src/shared/services/llm/llm.interface.ts`
- `src/shared/services/llm/llm-factory.ts`
- `src/shared/services/llm/openai-provider.ts`, `anthropic-provider.ts`, `gemini-provider.ts`, `openrouter-provider.ts`
