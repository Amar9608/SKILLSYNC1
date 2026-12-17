---
name: frontend-performance
description: Use when investigating slow rendering, loading, interaction, bundle size, or animation performance in a frontend.
---

# Frontend Performance

## Workflow

1. Establish the affected route, device conditions, user-visible symptom, and a measurable baseline with available browser or build tools.
2. Inspect network requests, asset sizes, rendering work, React updates, and bundle composition before changing code.
3. Address the measured bottleneck with the smallest compatible change. Prioritize image sizing, request duplication, expensive computation, and avoidable rendering.
4. Preserve loading, error, and accessibility behavior. Do not trade clarity or correctness for a speculative micro-optimization.
5. Repeat the same measurement and report the before/after evidence and any remaining trade-offs.

## Guardrails

- Use existing project tooling and dependencies; avoid premature caching, custom schedulers, or broad rewrites.
- Keep React memoization tied to demonstrated work and stable props.
- Avoid blocking the main thread with large synchronous tasks and avoid layout reads/writes in hot animation loops.
- Reserve space for async media and test on a constrained viewport/network when possible.
- Do not claim a performance improvement without a relevant measurement.
