# 005: The AI proposes, the user approves, the server checks

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

The coach can suggest changes to the user's data: new tasks, goal updates, schedule blocks moved or split. A language model makes mistakes that look confident. In production it has referred to ids that did not exist, placed two blocks on top of each other, and invented a block at 5 AM. Letting the model write to the database directly was never an option.

## Decision

The model never writes. It produces a proposal, which the user sees as a card and approves or ignores. Three checks sit around that.

1. **Before the card is shown.** A guard checks the proposal against the user's real schedule and goals. If it finds problems, the model is told exactly what is wrong while the conversation is still open, so it can fix the proposal. The user does not get a card that would be refused later.
2. **When the user approves.** Every action's payload is validated against that action's own DTO. The user id comes from the signed-in session, never from the payload, and each domain service only finds rows that belong to that user. An id the model made up is treated as not found.
3. **Schedule changes are all or nothing.** A batch that touches schedule blocks is simulated first. If any id is not the user's, or the finished schedule would overlap, the whole batch is refused and nothing is written.

Other approved actions run one after another and are not wrapped in one transaction. Each reports its own result, so one failed action does not undo the ones the user approved that did work.

## Consequences

- The model's mistakes cost a retry, and they do not cost the user's data.
- The rules about what a valid schedule is live in code with tests, and the model is not trusted to know them.
- The two apply modes are deliberate. A schedule replacement that deletes the old block and then cannot place the new ones is worse than doing nothing, so it is all or nothing. A list of unrelated tasks is better partly applied than fully rejected.
- Cost: the guard and the simulation repeat rules that the schedule service also enforces. When a schedule rule changes, both places need the change.

## In the code

- `src/modules/coach-ai/proposal-guard.ts`
- `src/modules/coach-proposals/coach-proposals.service.ts`
- `src/modules/coach-proposals/schedule-batch-plan.ts`
