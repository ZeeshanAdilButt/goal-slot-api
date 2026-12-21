# Architecture decision records

Each file records one design choice in this API: what was decided, why, what it costs, and where it lives in the code.

These records were written down in December 2026. The decisions themselves are older and were already in the code, so each record describes the code as it stands today, including the limits we know about.

| No. | Decision |
|---|---|
| [001](001-one-module-per-domain-area.md) | One module per domain area, shared code in `src/shared` |
| [002](002-idempotency-keys-on-writes.md) | Idempotency keys on write requests |
| [003](003-llm-providers-behind-one-interface.md) | LLM providers behind one interface |
| [004](004-user-keys-encrypted-at-rest.md) | Users bring their own LLM key, encrypted at rest |
| [005](005-ai-proposes-user-approves-server-checks.md) | The AI proposes, the user approves, the server checks |
| [006](006-per-user-limits-on-ai-calls.md) | Per-user limits on AI calls |

## Format

- **Status**: Accepted, Superseded or Proposed.
- **Context**: the problem and what forced a choice.
- **Decision**: what we do.
- **Consequences**: what gets easier, what gets harder, and known limits.
- **In the code**: the files to read.

A new record gets the next number. A decision that changes gets a new record that supersedes the old one; the old one stays.
