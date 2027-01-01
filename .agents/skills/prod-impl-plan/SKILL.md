---
name: prod-impl-plan
description: >-
  Runs Phase D (Step 10) of the 10-step SDLC workflow: populates
  06-prod-impl-plan.md from the ticket's accumulated artifacts, git diff,
  config changes, and DB migrations. Use when preparing a ticket for
  production release or generating a Production Implementation Plan.
---

# Production Implementation Plan (Phase D: Step 10)

## Preconditions
- Identify `<TICKET-ID>` and check `.ai-workflow/tickets/<TICKET-ID>/` for all available artifacts (`01-refined-spec.md` through `05-adr-v2.md`).
- Read `.ai-workflow/templates/prod-impl-plan.md`.

## Steps
1. Inspect the accumulated ticket artifacts and `git diff` / migration files to collect:
   - Affected services and new image/version tags (ask the user for any release tags not present in git)
   - Config, environment variable, or feature flag changes
   - Forward and rollback DB migration order and lock/data risks
   - Key smoke-test endpoints and observability checks
2. Populate `.ai-workflow/tickets/<TICKET-ID>/06-prod-impl-plan.md` strictly matching `.ai-workflow/templates/prod-impl-plan.md`.
3. Mark any unknown operational values (e.g., exact prod release window, image tag, vault secret path, PIC/reviewer) clearly as `<TODO: ...>` rather than guessing.
4. Present the link to `06-prod-impl-plan.md` and list any `<TODO>` fields that need user input before release.

## Validation
- Confirm all 6 sections (tags, config/env, forward/rollback migrations, deploy steps, rollback plan, post-deploy verification checklist) are complete or explicitly marked `<TODO>`.
