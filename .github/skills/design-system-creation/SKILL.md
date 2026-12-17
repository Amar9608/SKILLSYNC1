---
name: design-system-creation
description: Use when defining or extending shared visual tokens and reusable UI patterns across multiple screens or components.
---

# Design System Creation

## Workflow

1. Audit existing styles, CSS variables, Tailwind configuration, components, and real screens. Preserve useful conventions and identify duplication before adding new tokens.
2. Define a small semantic foundation for color, typography, spacing, radii, borders, elevation, and focus. Prefer role-based names such as `surface`, `text-muted`, and `action` over component-specific names.
3. Map tokens to existing implementation mechanisms. Keep values centralized and avoid competing sources of truth.
4. Document component states and usage: default, hover, focus-visible, disabled, loading, invalid, and responsive behavior where relevant.
5. Apply the system to representative screens and check contrast, consistency, and exceptions before expanding it.

## Guardrails

- Do not replace the framework, CSS architecture, or existing design system for a token cleanup.
- Keep the initial palette and type scale compact; add a token only for a repeated, meaningful need.
- Make focus and status colors distinct and accessible.
- Prefer composition and spacing over decorative effects.
- Explain intentional exceptions so shared components do not accumulate undocumented variants.
