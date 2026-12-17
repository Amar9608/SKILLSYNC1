---
name: ui-design-audit
description: Use when evaluating an existing interface for visual consistency, usability, responsive quality, accessibility, and actionable design improvements.
---

# UI Design Audit

## Workflow

1. Inspect the relevant routes and components, run the app when possible, and capture the current behavior before proposing changes.
2. Evaluate hierarchy, typography, spacing, content clarity, consistency, responsive behavior, interaction feedback, accessibility, and loading/error states.
3. Record findings with the affected screen or component, user impact, severity, and a concrete recommendation. Separate verified issues from hypotheses.
4. Prioritize the smallest set of changes that materially improves usability. Preserve good existing patterns and avoid redesigning unaffected screens.
5. Recheck the changed flows at narrow and wide sizes, with keyboard interaction and reduced motion where applicable.

## Audit standards

- Do not use “modern” or “polished” as a substitute for a specific finding.
- Check real text lengths and validation states, not only ideal demo content.
- Use automated accessibility checks as support, not as the only evidence.
- If visual inspection is unavailable, state that limitation and audit source-level structure instead.
- When 21st MCP is configured, use only its allowed discovery/review tools to evaluate candidate components; inspect provenance and fit before adoption.
