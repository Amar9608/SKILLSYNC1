---
name: SkillSync Product UI
description: A cohesive, high-contrast no-cream visual system for the SkillSync product.
colors:
  primary: "#C9A66A"
  gold-highlight: "#DFC28B"
  signal-red: "#A63D35"
  neutral-black: "#0D0C0A"
  neutral-surface: "#15130F"
  neutral-raised: "#201C16"
  neutral-text: "#F3EEE4"
  neutral-muted: "#C1B7A6"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(36px, 4.7vw, 58px)"
    fontWeight: 680
    lineHeight: 1.04
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(29px, 3.2vw, 38px)"
    fontWeight: 690
    lineHeight: 1.12
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 680
    lineHeight: 1.4
rounded:
  control: "8px"
  mark: "12px"
  panel: "22px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-black}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "16px 24px"
    height: "54px"
  input-auth:
    backgroundColor: "{colors.neutral-raised}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "52px"
---

# Design System: SkillSync Product UI

## Overview

**Creative North Star: "The Project Folio"**

This visual system applies across authentication, the signed-in workspace, and public community pages. It pairs near-black and charcoal surfaces with warm metallic gold, using red only for errors and destructive actions. The project vignette is explicitly illustrative; it is not customer proof or a screenshot of live project data.

The interface keeps existing routes, forms, permissions, and data flows intact. Email and password remain the supported entry methods, and public registration creates a standard user account. Public registration must never expose administrator role selection.

**Key Characteristics:**

- High-contrast charcoal surfaces across authentication, workspace, and community screens.
- Gold marks progress, primary actions, and keyboard focus; red is reserved for errors and destructive actions.
- Inputs and cards use raised charcoal surfaces rather than cream or white panels.
- Motion remains restrained and respects reduced-motion preferences.

## Colors

The palette combines warm metallic gold, near-black surfaces, and legible light text; red is a restrained semantic signal.

### Primary

- **Burnished Gold**: Primary action and important visual markers on the dark surface.
- **Pale Gold**: Headline emphasis, icon details, and selected states.

### Secondary

- **Signal Red**: Errors and destructive actions only.

### Neutral

- **Deep Charcoal**: Page backgrounds and outer shells.
- **Raised Charcoal**: Cards, panels, and form fields.
- **Warm Light Text**: Primary content on dark surfaces.
- **Muted Sand Text**: Supporting copy and placeholders.

### Named Rules

**The Gold Has a Job Rule.** Gold marks action, hierarchy, and meaningful progress; do not scatter it as decoration.

**The Red Means Attention Rule.** Reserve red for errors and destructive actions, never as a second general-purpose accent.

## Typography

**Display Font:** Inter (with the project UI sans-serif stack)
**Body Font:** Inter (with the project UI sans-serif stack)
**Label/Mono Font:** The same UI sans-serif stack; uppercase tracking is limited to small folio metadata.

**Character:** A compact, confident sans-serif hierarchy keeps the authentication task readable. Large headlines use tight tracking and balanced line breaks; field labels remain plain and explicit.

### Hierarchy

- **Display** (680, responsive 36–58px, 1.04 line height): Left-panel product statement.
- **Title** (690, responsive 29–38px, 1.12 line height): Sign-in or registration heading.
- **Body** (400, 14px, 1.75 line height): Supporting copy.
- **Label** (680, 12px, 1.4 line height): Visible form labels and controls.

### Named Rules

**The Task First Rule.** Form headings and labels describe the action; promotional language never replaces a control's name.

## Layout

The authentication card is a two-column split: a slightly wider folio/story panel and a centered form column. At tablet and phone widths, the form moves first in reading and visual order, followed by a compact project vignette. Workspace pages retain their responsive sidebar and content grids; public pages use a centered content width and collapse grids as needed. Keep touch targets, content order, and controls usable at narrow widths.

## Elevation & Depth

Depth comes from restrained panel borders, soft offset shadows, layered project sheets, and tonal separation rather than translucent glass. The main panel uses a low-contrast edge; the primary button has a diffuse shadow that increases slightly on hover.

### Shadow Vocabulary

- **Authentication panel** (`0 30px 90px rgba(0, 0, 0, 0.42)`): Separates the overall entry surface from the dark page shell.
- **Primary action** (`0 8px 18px rgba(94, 68, 28, 0.18)`): Gives the submit action modest depth.

## Shapes

The authentication shell has softly rounded corners; inputs and buttons use consistent, modest rounding. The logo mark and project-sheet silhouette provide small, distinctive variations. Keep the workspace vignette as a contained illustration and do not use its angled sheets as a default card pattern elsewhere.

## Components

### Buttons

- **Shape:** Rounded, compact corners.
- **Primary:** Gold fill with dark text, centered action label, and a trailing arrow.
- **Hover / Focus:** Slight lift and shadow change on hover; a clear gold focus outline for keyboard users.
- **Disabled:** Reduced opacity and wait cursor during submission.

### Cards / Containers

- **Corner Style:** The outer authentication panel is more rounded than the field controls.
- **Background:** Near-black page shell with charcoal cards and fields.
- **Shadow Strategy:** One soft shadow on the outer panel and a restrained action shadow.
- **Border:** Low-contrast gold-tinted edge on the outer panel.
- **Internal Padding:** Responsive, generous panel padding; tighter field and illustration spacing.

### Inputs / Fields

- **Style:** Visible label above a charcoal input with an icon and subtle border.
- **Focus:** Darker gold border and a visible focus ring.
- **Error / Disabled:** Errors use a deep red surface with readable pale-red text; submit buttons visibly indicate pending state.
- **Password visibility:** A keyboard-operable icon button independently toggles each password field and exposes its state to assistive technology.

### Signature Component

**Project Folio Illustration.** A clearly captioned project sheet, progress steps, and collaborator symbols make the workspace concept tangible without presenting invented customer data or metrics.

## Do's and Don'ts

### Do:

- **Do** keep email/password forms and route-switch links prominent and operable.
- **Do** preserve server-controlled role assignment; public users cannot choose administrator access.
- **Do** keep the project preview explicitly illustrative.
- **Do** respect reduced-motion preferences and keep form content visible without animation.
- **Do** keep the charcoal/gold palette consistent across workspace and public pages.
- **Do** reserve red for errors and destructive actions, not decorative gradients.

### Don't:

- **Don't** add social sign-in or password recovery controls until their flows exist.
- **Don't** use red as a decorative accent.
- **Don't** use cream or white surfaces for product panels or form fields.
- **Don't** treat the folio illustration as live project proof.
