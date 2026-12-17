---
name: professional-ui-ux
description: Use when shaping or improving a product interface and a clear visual direction, hierarchy, and interaction model are needed before implementation.
---

# Professional UI/UX

## Workflow

1. Identify the product, audience, primary task, and the most important action on each screen. Inspect existing routes, components, styles, and design tokens before proposing a direction.
2. Choose a restrained visual concept that fits the product. Define typography roles, a compact color palette, spacing, surfaces, borders, and interaction states using existing project conventions.
3. Sketch the page hierarchy in words or a small component outline before coding. Reuse shared components and tokens; avoid a generic hero-plus-card-grid when the product calls for a different structure.
4. Implement semantic, responsive UI with visible loading, empty, success, and error states. Keep controls functional and give them clear labels and focus states.
5. Review the result at mobile, tablet, and desktop widths; check keyboard use, contrast, reduced motion, and consistency with neighboring screens.

## Design checks

- Make the primary task obvious without making every element compete for attention.
- Use gradients, shadows, and translucent surfaces only when they strengthen hierarchy.
- Prefer existing dependencies and icons. Do not introduce a library solely for decoration.
- Verify that visual polish does not hide validation, permissions, or error information.
- When a design tool or component MCP is available, inspect candidates before adapting them; never treat generated output as production-ready without review.
