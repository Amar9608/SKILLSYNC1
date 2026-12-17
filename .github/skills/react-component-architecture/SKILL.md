---
name: react-component-architecture
description: Use when designing or refactoring React component boundaries, shared UI, data flow, or feature folders.
---

# React Component Architecture

## Workflow

1. Trace the relevant route, components, hooks, API calls, state, and tests. Preserve the current app architecture and public behavior.
2. Separate responsibilities around stable UI, domain behavior, and data access. Keep a component local until reuse or complexity justifies extraction.
3. Give components and props names tied to their purpose. Prefer explicit props and predictable state over hidden coupling or broad context.
4. Keep server state, form state, and presentation state in appropriate existing patterns. Handle pending, empty, invalid, and failed requests explicitly.
5. Add or update focused tests for user-visible behavior and verify navigation, keyboard interactions, and responsive composition.

## React guidance

- Follow the repository's JavaScript/JSX conventions and installed React version.
- Use semantic HTML and controlled boundaries for effects and subscriptions; clean up work on unmount.
- Avoid duplicated fetching, unnecessary re-renders, giant components, and abstractions that have only one trivial caller.
- Do not move business rules into styling or silently change API contracts.
- Check package manifests before proposing a dependency; do not install a second library for an existing capability.
