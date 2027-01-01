---
name: log-rca
description: >-
  Runs Phase C (Steps 8-9) of the 10-step SDLC workflow: filters large logs
  with extract-log.py, correlates log snippets with source code to write
  04-rca-log.md, fixes the bug with a regression test, and creates 05-adr-v2.md
  if the fix changes the original design. Use when QA reports an issue or log
  analysis / RCA is requested.
---

# Log Analysis, RCA & Fix (Phase C: Step 8–9)

## Preconditions
- Identify `<TICKET-ID>` and check `.ai-workflow/tickets/<TICKET-ID>/` for existing `01-refined-spec.md`, `02-adr-v1.md`, and `03-qa-handoff.md`.
- Read `.ai-workflow/templates/rca-log.md` and `.ai-workflow/templates/adr-template.md`.

## Steps

### Step 8 — Log Extraction & Root Cause Analysis
1. If the user points to a large log file (e.g., `/tmp/logs/app.log`), run `.ai-workflow/scripts/extract-log.py` to slice it by `--trace-id`, `--since`/`--until`, and/or `--keyword` instead of reading the whole file:
   ```bash
   python3 .ai-workflow/scripts/extract-log.py /tmp/logs/<file>.log --trace-id <TRACE_ID> -C 3
   ```
2. Cross-reference the extracted log snippet with the codebase (exact file and line numbers).
3. Write `.ai-workflow/tickets/<TICKET-ID>/04-rca-log.md` covering:
   - Symptoms (expected vs actual)
   - Relevant extracted log snippet
   - Root cause and affected code lines
   - Why existing tests missed it
   - Fix plan and whether the design changes

### Step 9 — Fix, Regression Test & ADR Update
1. Implement the minimal, safe fix following `.ai-workflow/rules/coding-standards.md`.
2. Add a regression test reproducing the exact QA issue and run the relevant test suite until green.
3. If the fix changes the architectural decision in `02-adr-v1.md`:
   - Create `.ai-workflow/tickets/<TICKET-ID>/05-adr-v2.md` explaining the updated decision and why v1 was insufficient.
   - Update the status header of `02-adr-v1.md` to `Superseded by 05-adr-v2.md`.
4. Update `04-rca-log.md` with the verification command and result.

## Validation
- Confirm the regression test passes and `04-rca-log.md` (plus `05-adr-v2.md` if needed) are saved in `.ai-workflow/tickets/<TICKET-ID>/`.
