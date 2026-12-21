# 002: Idempotency keys on write requests

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

The web and mobile clients retry a request when the network drops. Without protection, a retried "create task" or "start timer" runs twice and the user sees a duplicate. Fixing that inside every endpoint would mean writing the same check dozens of times.

## Decision

One global interceptor handles it for every module.

- A client may send an `Idempotency-Key` header on `POST`, `PUT`, `PATCH` and `DELETE`.
- The server stores the key with the user id, a SHA-256 hash of the method, route pattern and body, the response status and the response body.
- The same key with the same request, from the same user, gets the stored response back and the handler does not run again.
- The same key with a different request gets `409` with code `idempotency_key_reuse_with_different_payload`.
- Records expire after 24 hours. Expired rows are deleted at most once an hour, on a best-effort basis.
- Requests without the header, without a signed-in user, or with a read method pass straight through.

## Consequences

- Endpoints get retry safety without any code of their own.
- The header is optional, so old clients keep working.
- A key belongs to one user. Another user sending the same key is treated as a new request.
- Known limit: the lookup and the store are two steps. Two requests with the same key that arrive at the same moment can both run the handler; the second store then fails on the unique key and is ignored. This protects against retries after a timeout, which is the common case, and not against a true double submit within the same few milliseconds. Closing that gap needs the key to be claimed before the handler runs.
- Known limit: the response is stored after it is sent, without waiting. If the process dies in between, a retry runs the handler again.

## In the code

- `src/shared/idempotency/idempotency.interceptor.ts`
- `src/shared/idempotency/idempotency.service.ts`
- `src/shared/idempotency/idempotency.module.ts` (registered as a global interceptor)
- `prisma/schema.prisma`, model `IdempotencyRecord`
