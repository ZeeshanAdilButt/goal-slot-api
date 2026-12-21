# 006: Per-user limits on AI calls

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

A model call costs money and takes seconds. One user in a retry loop, or one client bug, could spend a month of someone's key in an afternoon. The default rate limiter counts by IP address, which is wrong here: many users can share one office address, and one user can arrive from several.

## Decision

Two limits apply to the coach endpoints, both counted per signed-in user.

- **Request limit:** 30 AI requests in 24 hours. The limiter's tracker is overridden to use the user id from the session. It falls back to the IP address only if no user is attached, which should not happen because authentication runs first.
- **Token budget:** each saved user key has a token limit for a 30 day window, 100,000 by default. Usage is added after each call. When the window is older than 30 days it resets on the next call. A user at the limit gets `429` with the used and allowed counts in the response.

Both limits answer with `429`, so clients handle them the same way.

## Consequences

- Spend per user has a ceiling that does not depend on client behaviour.
- The response tells the client how much is used, so the app can show it before the user hits the wall.
- Known limit: the budget is checked before a call and added to after it. Several calls started at the same moment can each pass the check, so a user can go over by the size of those calls. The request limit keeps that small.
- Known limit: the request counter lives in the API process. With more than one API instance each instance counts on its own, and the counter needs to move to a shared store.

## In the code

- `src/modules/coach-ai/user-throttler.guard.ts`
- `src/modules/coach-ai/coach-ai.controller.ts`
- `src/modules/coach-ai/coach-ai.service.ts`, `assertWithinBudget`
- `prisma/schema.prisma`, `tokensLimit` and `tokensWindowStart`
