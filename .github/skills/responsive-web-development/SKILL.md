---
name: responsive-web-development
description: Use when implementing or auditing a web interface across phone, tablet, desktop, zoom, and touch input sizes.
---

# Responsive Web Development

## Workflow

1. Inspect the current layout, CSS approach, breakpoints, shared components, and content constraints. Start with the narrowest supported viewport.
2. Use fluid sizing and layout primitives such as flexbox and grid. Add breakpoints only when the content or interaction needs a real layout change.
3. Preserve reading order and functionality when columns collapse. Avoid fixed widths, clipped controls, and horizontal page scrolling.
4. Make touch targets usable, forms readable, navigation operable, and images/media appropriately sized. Check long labels, validation messages, and empty states.
5. Verify representative narrow, medium, and wide widths, plus browser zoom and keyboard focus. Fix the underlying layout constraint rather than adding one-off offsets.

## Implementation notes

- Follow the repository's existing CSS or Tailwind conventions and design tokens.
- Prefer mobile-first rules and content-driven sizing; do not target specific device models.
- Keep controls accessible when navigation changes into a menu or drawer.
- Use `prefers-reduced-motion` for responsive animation behavior as well as reduced motion.
- Avoid layout shifts by reserving media space and keeping async content states intentional.
