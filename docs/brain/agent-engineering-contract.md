---
layout: default
title: "Agent Engineering Contract"
shiori_source_id: "beRj-vMOMy"
---

# Agent Engineering Contract

Shared baseline for coding agents working in Dragonshorn Studios repositories.

## Precedence
1. The current user request.
2. Repository-local `AGENTS.md`, `.ai/rules/`, README and CI configuration.
3. This shared contract.
4. General ecosystem conventions.

When rules disagree, follow the higher level and report the conflict. Never create a second tool-specific instruction file when the repository declares `AGENTS.md` canonical.

## Before changing code
- Read the repository instructions and the files surrounding the change.
- Inspect installed versions before choosing an API or package feature.
- Identify the product boundary, non-goals, trust boundaries and acceptance criteria.
- Reuse existing components, naming and directory conventions.
- Keep the change within the requested scope. Record unrelated findings instead of folding them into the diff.
- Do not add dependencies, new top-level directories or infrastructure without explicit approval.

## Implementation rules
- Prefer simple, explicit and deterministic behavior.
- Make state transitions and failure paths visible.
- Validate external input at the boundary and fail closed.
- Keep secrets out of source, logs, generated output, URLs and screenshots.
- For background work, check the effective automation decisions in Michishirube before choosing a retry strategy.
- Bound concurrency and test interruption and replay.
- Keep interfaces close to their consumers.
- Write comments for intent and constraints, not a narration of the code.

## Mutations and automation
- Map the steps that read, propose and change state before modifying an automation flow.
- Verify the product’s approval policy and test denied and stale requests against the applicable Michishirube decisions.
- Never invent permissions, silently broaden scope, auto-merge, force-push or destroy state.
- Prefer worktrees or other isolated checkouts for concurrent work.
- Preserve user changes and never clean or rewrite unrelated work.

## Completion

A change is complete only when:
- behavior and failure paths are covered at the level appropriate to the repository;
- relevant formatting, linting, type checks, tests and build checks pass;
- documentation or durable repository rules are updated when the change creates a lasting convention;
- the final report names what changed, what was verified and any remaining risk.

## Durable engineering knowledge

Michishirube is the sole source of truth for ADRs. In a marked checkout run michishirube context before design work. Inspect relevant entries and respect project exclusions. Path filters alone can miss decisions. Search before proposing a decision, rejected approach, protected boundary or verified pitfall. Submit new and replacement ADRs through Michishirube review only. Preserve the rationale, rejected alternatives, consequences, source revision and relevant code paths. A proposal remains pending until approved. Reference ledger IDs in documentation and Shiori. Do not maintain parallel ADR files in repositories or AFFiNE.

Keep procedure and reusable engineering guidance in AFFiNE/Shiori, local operating instructions in the repository, and implementation tracking in the issue tracker. Use the Melfina graph for durable organizational facts and private files for working analysis and plans.
