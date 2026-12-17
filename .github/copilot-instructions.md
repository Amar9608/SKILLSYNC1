# SkillSync Copilot instructions

## Engineering approach

- Start by inspecting the affected files, nearby components, API routes, and existing tests.
- For non-trivial work, summarize the proposed approach before editing. Ask before destructive changes, data migrations, or changes that would replace the current architecture.
- Preserve existing behavior and reuse project components, helpers, conventions, and design tokens. Keep changes scoped to the request.
- Use clear component and variable names, explicit error states, and accessible HTML. Do not hide failures behind silent defaults.
- Validate the result with focused tests and builds; report anything that could not be verified.

## Project architecture

- The frontend is React 18 with Create React App 5, JavaScript/JSX, React Router 6, Axios, Tailwind CSS 3, and React Icons. It lives in `client/`.
- The backend is Express 5 with Mongoose 8 and lives in `server/`; route handlers and schemas are in `server/routes/` and `server/models/`.
- Preserve this structure. Do not migrate frameworks, introduce TypeScript, or add duplicate design systems without an explicit request.
- Keep API values and validation consistent between frontend forms, Express routes, and Mongoose schemas. Validate on the server as well as in the UI.
- Never read, print, or commit `.env` values, credentials, or personal data. Keep secrets out of logs and examples.

## React, UI, and accessibility

- Build a cohesive, polished interface with clear hierarchy, consistent spacing, restrained color, and responsive layouts for mobile, tablet, and desktop.
- Prefer existing shared components and CSS variables over one-off styles. Keep loading, empty, success, and error states intentional and visible.
- Use semantic landmarks, associated labels, keyboard-operable controls, visible focus, sufficient contrast, and meaningful accessible names.
- Test important interactions, including validation, navigation, and narrow-screen behavior. Avoid decorative controls that do not work.
- Use the existing `react-icons` dependency for icons; do not add another icon package without a concrete need.
- Respect `prefers-reduced-motion`. Prefer `motion/react` for common React transitions; use GSAP for genuinely complex timelines and clean up timelines/triggers on unmount. Add Lenis only where smooth scrolling improves the experience and ensure reduced-motion users retain native scrolling.
- Keep animation subtle, performant, and non-blocking. Avoid layout shifts and unnecessary scroll listeners.

## Forms, performance, and quality

- Keep simple forms native and accessible. For larger forms, use React Hook Form with Zod and the resolver, while retaining server-side validation.
- Avoid unnecessary dependencies, duplicate utilities, premature abstractions, and expensive re-renders. Lazy-load only when it improves user-perceived performance.
- Follow `.prettierrc`; retain the existing Create React App `eslintConfig` in `client/package.json`. Do not add a competing `eslint.config.js` unless the toolchain is deliberately migrated.
- Add focused tests for new behavior and regressions. Useful commands:
  - `Set-Location client; npm test -- --watchAll=false`
  - `Set-Location client; npm run build`
  - `node --check server/routes/<changed-route>.js`

## Design references

Use these as inspiration and component references when they fit the existing product; adapt patterns to SkillSync rather than copying whole pages:

- https://21st.dev/
- https://magicui.design/
- https://ui.aceternity.com/
- https://www.reactbits.dev/
- https://ui.shadcn.com/
- https://uiverse.io/

## Frontend skills and design tools

- Before a matching UI task, apply the relevant workflow in `.github/skills/`; these skills supplement this file and do not override project architecture or safety constraints.
- For major redesigns, inspect the current routes and behavior, identify evidence-backed design issues, propose a focused visual direction, then implement and test the changed flows.
- Reuse installed dependencies and design tokens. Do not add a competing design system or animation library without a concrete need.
- The configured 21st.dev MCP is limited to component discovery and inspection tools (`find`, `show`, and `check`). Treat results as references to evaluate, not code to adopt without review.
- Do not run third-party skill installers or scripts without approval. Astryx requires React 19+ and StyleX; do not add it to this React 18 application.
