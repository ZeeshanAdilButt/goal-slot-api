# 004: Users bring their own LLM key, encrypted at rest

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

The coach calls a paid model on the user's behalf, and users can save their own provider key for it. That makes us the keeper of a secret that costs the user money if it leaks.

## Decision

- A saved key is encrypted with AES-256-GCM before it is written to the database. Each save uses a fresh random 12 byte IV, and the authentication tag is stored with the ciphertext.
- The master key comes from the `BYOK_ENCRYPTION_KEY` environment variable. Start-up validation refuses to boot unless it is base64 that decodes to exactly 32 bytes.
- Every record carries a `keyVersion`, currently 1, so the master key can be rotated later without guessing which key encrypted which row.
- The API never returns the key. It returns a masked hint, for example the provider prefix and the last four characters.
- Plaintext and ciphertext are never logged.
- The key prefix is checked against the chosen provider when it is saved, so a key pasted under the wrong provider is rejected early.

## Consequences

- A database leak alone does not expose user keys. The attacker would also need the master key from the server environment.
- GCM detects tampering: a changed ciphertext fails to decrypt.
- If the master key is lost, every saved key is unusable and users must enter theirs again.
- Rotation is planned for and not built yet. It needs a second master key and a pass that re-encrypts rows from version 1 to version 2.
- The key is decrypted in memory for each model call, so a compromised server process could still read it. That risk is accepted.

## In the code

- `src/shared/services/encryption.service.ts`
- `src/modules/coach-byok/coach-byok.service.ts`
- `src/shared/configuration/env.validation.ts`
- `docs/coach-api.md`, section BYOK
