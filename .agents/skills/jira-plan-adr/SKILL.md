---
name: jira-plan-adr
description: >-
  Runs Phase A (Steps 1-2) of the 10-step SDLC workflow: inspects the codebase
  for a Jira ticket, asks targeted clarification questions, then produces
  01-refined-spec.md and 02-adr-v1.md before stopping at the mandatory approval
  gate. Use when the user pastes a Jira ticket or asks to refine, clarify, or
  plan architecture for a ticket.
---

# Jira Refinement, Spec & ADR (Phase A: Step 1–2)

## Preconditions
- Confirm the `<TICKET-ID>` (e.g., `PAY-1234`). If missing, ask the user.
- Read `.ai-workflow/templates/jira-refinement.md` and `.ai-workflow/templates/adr-template.md`.
- Read `.ai-workflow/rules/coding-standards.md`.

## Steps

### Step 1 — Code Context & Clarification
1. Inspect the relevant modules, endpoints, DB schemas/migrations, and existing tests in the repo.
2. Summarize your findings concisely (what already exists, which files are likely affected).
3. Produce a prioritized list of clarification questions covering:
   - Edge cases and business rules
   - Database impact, migrations, and indexes
   - Backward compatibility & API contracts
   - Failure modes, timeouts, retries, and idempotency
   - Config / feature flags / downstream service dependencies
4. Wait for the user's answers before finalizing the spec and ADR.

### Step 2 — Generate Spec & ADR v1
1. Create `.ai-workflow/tickets/<TICKET-ID>/01-refined-spec.md` following `.ai-workflow/templates/jira-refinement.md` with clear Acceptance Criteria and Technical Scope.
2. Create `.ai-workflow/tickets/<TICKET-ID>/02-adr-v1.md` following `.ai-workflow/templates/adr-template.md` (Context, Decision, Alternatives Considered, Consequences & Risks).
3. Present links to both artifacts and a brief summary.

## ⛔ Mandatory Gate 1
STOP here. Do **NOT** modify application code or write tests until the user explicitly replies with **`Approved`** or **`Lanjut Eksekusi`**.
