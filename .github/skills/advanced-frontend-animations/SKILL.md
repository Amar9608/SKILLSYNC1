---
name: advanced-frontend-animations
description: Use when adding purposeful React or web animation, especially transitions, scroll-triggered sequences, or interactive motion.
---

# Frontend Animation

## Workflow

1. Identify what the motion communicates: state change, hierarchy, continuity, or feedback. If it has no user benefit, do not add it.
2. Inspect existing motion dependencies and patterns. Use CSS for small transitions, the project's React animation library for component state, and GSAP/ScrollTrigger only for timelines that need them.
3. Keep animation tied to component lifecycle and clean up timelines, observers, and listeners. Avoid layout-thrashing properties and unbounded scroll work.
4. Provide a reduced-motion alternative using `prefers-reduced-motion`; preserve content and functionality when motion is removed.
5. Check interruption, rapid repeat interactions, loading, route changes, and narrow-screen behavior. Confirm motion does not obscure controls or cause layout shifts.

## Guardrails

- Follow installed package versions and existing project conventions; do not add a library for a single simple effect.
- Prefer transforms and opacity over repeated layout or paint-heavy work.
- Use scroll-triggered motion sparingly and provide a stable initial state if scripts fail.
- Avoid autoplaying large media or essential information conveyed only by animation.
- Do not combine animation systems on the same element without a clear ownership boundary.
