# AI Workflow Harness Rules (10-Step SDLC)

This workspace uses a structured 4-phase, 10-step SDLC workflow stored in `.ai-workflow/` as the single source of truth across agents and sessions.

## Directory Layout

- `.ai-workflow/rules/` — Coding standards and QA automation repo conventions.
- `.ai-workflow/templates/` — Reusable templates for refinement, ADR, QA handoff, RCA, and prod implementation plan.
- `.ai-workflow/scripts/extract-log.py` — Local log-slicing CLI to filter large logs by `trace_id`, time range, or keyword before sending snippets to the agent.
- `.ai-workflow/tickets/<TICKET-ID>/` — Per-ticket artifacts:
  - `01-refined-spec.md`
  - `02-adr-v1.md`
  - `03-qa-handoff.md`
  - `04-rca-log.md`
  - `05-adr-v2.md`
  - `06-prod-impl-plan.md`

## Workflow Phases & Mandatory Gates

### Phase A: Refinement & Planning (Step 1–2)
- Use skill `jira-plan-adr` when given a Jira ticket to refine or plan.
- Read relevant repository code first, then ask targeted clarification questions (edge cases, DB impact, backward compatibility, failure modes).
- After clarification, produce `01-refined-spec.md` and `02-adr-v1.md`.
- **⛔ GATE 1 (Mandatory Approval — Step 2):** You MUST NOT modify application code until the user explicitly writes **`Approved`** or **`Lanjut Eksekusi`**.

### Phase B: Execution, Test & Automation (Step 3–6)
- Use skill `execute-and-automate` (compatible with `/teamwork` for parallelizing implementation, automation tests, and QA docs).
- Follow `.ai-workflow/rules/coding-standards.md` and `.ai-workflow/rules/qa-automation-rules.md`.
- Run repo test suites (`mvn test`, `./gradlew test`, or `go test ./...`) until green before moving forward.
- **⛔ GATE 2 (Mandatory Approval — Step 5):** Before executing `git push`, show the branch name, concise `git diff --stat`, and proposed commit message, then wait for user confirmation (unless the user explicitly authorized auto-push for this ticket).
- Generate `03-qa-handoff.md` from actual `git diff` and DB migrations.

### Phase C: Standby & RCA for QA Issues (Step 7–9)
- Ticket context remains persisted in `.ai-workflow/tickets/<TICKET-ID>/`.
- Use skill `log-rca` when QA reports an issue or provides extracted logs.
- Never ask the user to paste huge raw log files; use `.ai-workflow/scripts/extract-log.py` to slice by `trace_id`, time window, or keyword first.
- Write `04-rca-log.md`, apply the fix with a regression test, and if design changes, write `05-adr-v2.md` and mark `02-adr-v1.md` as `Superseded by 05-adr-v2.md`.

### Phase D: Release Preparation (Step 10)
- Use skill `prod-impl-plan` to populate `06-prod-impl-plan.md` using `.ai-workflow/templates/prod-impl-plan.md`.
- Summarize image/version tags, config/env diffs, forward & rollback DB migration order, and post-deploy verification checklist.

## General Safety Rules
- Always keep ticket IDs consistent across folder names, branch names, and commit messages.
- Never commit secrets, credentials, or raw production logs into the repository.
- When updating existing code, preserve repo conventions and avoid unrelated refactors.
