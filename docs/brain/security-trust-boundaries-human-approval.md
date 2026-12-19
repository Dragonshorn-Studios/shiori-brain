---
layout: default
title: "Security, Trust Boundaries & Human Approval"
shiori_source_id: "qwe7oRtmJp"
---

# Security, Trust Boundaries & Human Approval

Cross-project rules for agents, automation, CI workers and MCP applications.

## Classify every boundary

Before implementation, identify:
- trusted orchestrator and operator;
- untrusted repository content, user input, webhook payloads, model output and subprocess output;
- credentials and secret references;
- external systems that can be read or mutated;
- irreversible or expensive operations.

## Least authority
- Grant the smallest filesystem, network, GitHub App, database and process permissions required.
- Use the effective worker authority decision in Michishirube (#143) when reviewing publication paths.
- Inspect worker permissions and test a denied publication with a fake publisher.
- Trace each credential reference to its runtime consumer using Michishirube #148. Check its lifetime and verify that unrelated consumers cannot resolve it.

## Fail closed

Use the applicable scope decision in Michishirube (#147) to test missing, ambiguous and unauthorized targets. Reject malformed input. Never silently downgrade a validation failure or proceed after losing the evidence needed to act safely.

## Human approval

Consult the effective approval decision in Michishirube (#144). Trace a consequential change from proposal to execution. Test refusal, a changed target and a changed revision. Inspect the actor and outcome in the audit trail. Include deployments, secret changes, destructive maintenance, publication and broad automated fixes where applicable.

## Secret handling
- Never commit `.env`, tokens, cookies, private keys or credential-bearing URLs.
- Never echo secrets in logs, errors, screenshots, artifacts or model prompts.
- Redact before persistence and before crossing process boundaries.
- Store only what is necessary and encrypt sensitive values at rest.

## Isolation and reproducibility
- Run untrusted code in an isolated workspace with bounded time and resources.
- Use the effective retry decision in Michishirube (#145) to select a replay test.
- Interrupt a test job after its first external effect and verify the result after resumption.
- Check whether the audit trail lets an operator reconstruct the proposal, approval and execution.
- Test the content boundary in Michishirube #146 with a fixture containing instructions inside retrieved text. Verify that the fixture cannot trigger an action.
