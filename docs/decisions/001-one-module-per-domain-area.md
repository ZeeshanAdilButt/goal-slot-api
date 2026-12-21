# 001: One module per domain area, shared code in `src/shared`

**Status:** Accepted
**Recorded:** 2026-12-21

## Context

GoalSlot started as goals, tasks and time entries. It then grew a schedule, notes, whiteboards, reminders, sharing, billing, calendar and Notion integrations, and an AI coach. The code needed a structure where a change to one feature stays inside that feature's files.

## Decision

Each domain area is one NestJS module under `src/modules`, with its own controller, service, DTOs and tests. There are 37 today, for example `goals`, `tasks`, `schedule`, `time-entries`, `notes`, `stripe`, and the coach split into `coach-ai`, `coach-byok`, `coach-proposals`, `coach-journal` and others.

Code that is not about one domain area lives in `src/shared`: configuration and start-up validation, exception filters, the idempotency interceptor, encryption, and the LLM providers.

A module that needs another area's behaviour imports that module and calls its service. It does not read the other module's tables directly.

## Consequences

- A feature is easy to find, and its tests sit next to it.
- The coach could be split into small modules with clear jobs: one talks to the model, one stores keys, one applies approved changes.
- Known limit: the rule "go through the other module's service" is a convention. Nothing in CI checks it. Most cross-module imports today are `auth` guards, then `coach-ai`, `goals` and `reminders`. A boundary lint rule is the next step if the team grows.
- Known limit: all modules share one PostgreSQL schema through Prisma, so a module can still be coupled to another through a relation. We accept that for one deployable API.

## In the code

- `src/modules/*`
- `src/shared/*`
- `src/app.module.ts`
