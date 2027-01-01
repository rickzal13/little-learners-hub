---
name: execute-and-automate
description: >-
  Runs Phase B (Steps 3-6) of the 10-step SDLC workflow: implements approved
  specs with unit/integration tests, adds API automation tests in the separate
  automation repo, prepares branch/commit/push behind Gate 2 confirmation, and
  generates 03-qa-handoff.md. Use after the user approves 01-refined-spec.md
  and 02-adr-v1.md (or invokes /teamwork).
---

# Execute, Test, Automate & QA Handoff (Phase B: Step 3–6)

## Preconditions
- Verify `.ai-workflow/tickets/<TICKET-ID>/01-refined-spec.md` and `02-adr-v1.md` exist and the user has approved execution (`Approved` / `Lanjut Eksekusi`).
- Read `.ai-workflow/rules/coding-standards.md`, `.ai-workflow/rules/qa-automation-rules.md`, and `.ai-workflow/templates/qa-test-doc.md`.

## Steps

### Step 3 — Implement & Unit/Integration Test (Main Repo)
1. Implement code strictly following `01-refined-spec.md`, `02-adr-v1.md`, and `coding-standards.md`.
2. Explicitly verify:
   - Thread-safety / concurrency
   - Connection pool & outbound timeouts
   - Idempotency for retried writes
   - Consistency with existing repo design patterns
3. Write unit tests (happy path + negative/edge cases) and integration tests matching repo conventions.
4. Run the test suite (`mvn test`, `./gradlew test`, or `go test -race ./...`) until green.

### Step 4 — Automation Tests (Separate Repo)
1. Locate the automation repo path configured in `.ai-workflow/rules/qa-automation-rules.md` (or multi-root workspace).
2. Read the existing boilerplate, helpers, fixtures, and naming conventions first.
3. Add new API test scenarios covering happy paths, negative cases, and edge cases from `01-refined-spec.md`.
4. Run the automation test command if the environment permits; otherwise note why it could not be executed locally.

### Step 5 — Branch, Diff Check & Push
1. Ensure changes are on a ticket-named branch (e.g., `feat/<TICKET-ID>-<slug>`).
2. Run `git status` and `git diff --stat` (plus inspect DB migrations if any).
3. **⛔ Mandatory Gate 2:** Present the branch name, concise diff summary, test results, and proposed commit message, then ask for confirmation before running `git commit` / `git push` (unless the user explicitly enabled auto-push for this ticket).

### Step 6 — Generate QA Handoff Docs
1. From the actual `git diff`, DB migrations, and added automation tests, write `.ai-workflow/tickets/<TICKET-ID>/03-qa-handoff.md` using `.ai-workflow/templates/qa-test-doc.md`.
2. Include changed endpoints/payloads/behaviors, a Mermaid flow diagram, DB verification queries, and suggested QA test scenarios.

## Validation
- Confirm main repo tests pass, Gate 2 was honored before push, and `03-qa-handoff.md` reflects the exact diff.
