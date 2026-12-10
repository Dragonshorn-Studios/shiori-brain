---
layout: default
title: "Issue to PR"
shiori_source_id: "PNw3jqK4ic"
---

Start the installed T3 Code workflow `issue to pr` when the user asks to take a project issue or short change description through planning, implementation and pre-PR review.
1. Resolve the intended existing checkout to an absolute path. Prefer the current Git checkout when it matches the request. Ask for the target if running in a scratch directory with no identifiable project. Preserve the issue reference or description as supplied.
2. Build a JSON payload with `project` and `request`. Forward explicit model preferences as optional aliases. For `researcher` use `neon`, `astra`, `grok` (Grok 4.7), or `auto`. For `coder` use `swe` (SWE-2), `flash` (GLM-5.3 Flash), or `auto`. Omit unspecified fields. GLM-5.4 runs the comprehensive review. Clarify unsupported model choices.
3. Start the workflow with the local T3 CLI: `t3 workflow start "issue to pr" --key <run-key> --input <json> --json`. Pass serialized JSON as one argument. Use a fresh run key for new work and reuse it when retrying the same launch. On Windows, if t3 resolves to a .cmd shim, invoke the underlying T3 CLI executable and its entrypoint from the installed shim with a native argument array so quotes, spaces and shell metacharacters in the request survive.
4. Return the run ID and current gate. The workflow owns planning, approvals, Lerd worktree setup, coding, review and publication. Leave outstanding workflow questions to the user. If the workflow definition or requested model is unavailable, report the exact blocker.

Example invocation: `$issue-to-pr Work on #184. Use Astra for research and GLM Flash to implement.`
