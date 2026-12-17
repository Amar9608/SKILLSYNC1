---
name: website-redesign
description: Use when refining or redesigning an existing website while preserving its useful behavior, architecture, and product identity.
---

# Website Redesign and Refinement

## Workflow

1. Map existing routes, audience, essential actions, data flows, design conventions, and tests. Identify what already works before suggesting a redesign.
2. List the specific usability or visual weaknesses supported by evidence. Agree on a coherent direction and scope before making broad changes.
3. Reuse established components and dependencies. Change one coherent area at a time and preserve route behavior, permissions, validation, and API contracts.
4. Implement responsive states, meaningful empty/loading/error feedback, accessible interactions, and purposeful motion only where it supports the flow.
5. Run focused tests and builds, then audit changed screens at phone, tablet, and desktop widths. Report what changed and what could not be visually verified.

## Guardrails

- Do not rewrite frameworks, folders, authentication, or data models to achieve a visual refresh.
- Avoid replacing working features with decorative placeholders or nonfunctional controls.
- Protect user changes and unrelated work; inspect the worktree before editing.
- Do not invent product claims, content, metrics, or success states.
- Keep the patch focused and fix only issues introduced by the redesign.
