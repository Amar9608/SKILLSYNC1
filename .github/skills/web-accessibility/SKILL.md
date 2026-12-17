---
name: web-accessibility
description: Use when implementing or reviewing UI semantics, keyboard access, forms, dialogs, contrast, motion, and assistive-technology behavior.
---

# Web Accessibility

## Review workflow

1. Identify page landmarks, heading order, interactive controls, forms, dynamic updates, and any custom widgets.
2. Prefer native HTML elements. Give inputs visible associated labels, instructions, and field-level errors; give icon-only controls an accessible name.
3. Verify keyboard operation, logical focus order, visible focus, Escape behavior where appropriate, and focus restoration after dialogs or menus close.
4. Check text and control contrast, zoom/reflow, touch target usability, alt text, and status announcements. Do not use color alone to convey meaning.
5. Respect reduced-motion preferences and ensure content remains available without animation. Run the project's existing accessibility or test tooling when available.

## Guardrails

- Do not add ARIA where native semantics already provide the behavior.
- Keep focus visible and do not trap it outside a modal dialog.
- Ensure validation errors identify the affected field and describe how to fix it.
- Test actual interactions rather than assuming a static screenshot proves accessibility.
- Report unresolved limitations explicitly instead of claiming full compliance from automated checks alone.
