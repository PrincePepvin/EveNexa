---
name: "EveNexa Ivory & Champagne Gold"
description: "Luxury editorial design system for EveNexa, an AI-integrated Indian event planning and curated services platform."
---

## Overview

EveNexa is a luxury event-planning and curated services booking platform where customers arrange their own venue and customize Food & Catering, Decoration, Lighting, and Sound System services—either manually or with an optional AI planning assistant.

The visual identity blends **warm editorial minimalism** with **Indian celebratory refinement**. Generous ivory whitespace (`#FAF8F2`), soft cream surface layering (`#F3EFE5`), champagne gold highlights (`#C5A46D`), and deep charcoal typography (`#292723`) create a calm, high-trust atmosphere suitable for weddings, milestone celebrations, and bespoke gatherings. Light mode only—dark mode, neon hues, excessive gradients, and visual clutter are strictly avoided.

## Colors

The palette pairs warm ivory and soft cream surfaces with champagne gold accents and deep charcoal ink.

- **Brand Surfaces:** Ivory (`#FAF8F2`) serves as the primary canvas, Soft Cream (`#F3EFE5`) distinguishes secondary sections and panels, and pure White (`#FFFFFF`) elevates interactive cards.
- **Champagne Gold & Primary:** Champagne Gold (`#C5A46D`) is used for primary CTAs (paired with Charcoal `#292723` text for crisp legibility), active states, and refined accents. Deep Antique Gold (`#755A2A`) serves high-contrast text links and badges on light surfaces.
- **Ink & Borders:** Charcoal (`#292723`) handles all primary headings and body copy; Warm Grey (`#77736B`) handles supporting metadata; Soft Border (`#E9E2D5`) defines subtle card edges and dividers.
- **Semantic Status:** Muted emerald, warm amber, and deep crimson communicate booking, quotation, and payment states.

```yaml
colors:
  ivory: "#FAF8F2"
  soft-cream: "#F3EFE5"
  champagne-gold: "#C5A46D"
  charcoal: "#292723"
  warm-grey: "#77736B"
  soft-border: "#E9E2D5"
  primary: "#755A2A"
  on-primary: "#FFFFFF"
  primary-container: "#C5A46D"
  on-primary-container: "#292723"
  secondary: "#6B5C46"
  on-secondary: "#FFFFFF"
  secondary-container: "#F3EFE5"
  on-secondary-container: "#292723"
  surface: "#FAF8F2"
  on-surface: "#292723"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F3EFE5"
  surface-container: "#EDE7DA"
  surface-container-high: "#E9E2D5"
  surface-variant: "#F3EFE5"
  on-surface-variant: "#5C5851"
  outline: "#77736B"
  outline-variant: "#E9E2D5"
  success: "#2E6B4E"
  on-success: "#FFFFFF"
  success-container: "#E6F2EC"
  on-success-container: "#1E4A35"
  warning: "#9A6715"
  on-warning: "#FFFFFF"
  warning-container: "#FBF1DF"
  on-warning-container: "#6B4509"
  error: "#A62B2B"
  on-error: "#FFFFFF"
  error-container: "#FBEAEA"
  on-error-container: "#7A1C1C"
```

## Typography

EveNexa pairs **Cormorant Garamond** for editorial display and section headings with **Lato** for clean, legible body copy, forms, and pricing tables, plus **Spline Sans Mono** for booking references, quotation IDs, and tabular currency figures.

- Display and headline tokens above `32px` include `-mobile` counterparts for responsive viewports.
- All currency amounts (`₹`), dates, and guest counts use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 42px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Lato"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.3px
  label-md:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop layouts use a centered max-width container (`1280px` with `32px` horizontal padding) and a 12-column CSS Grid with `24px` gutters. Tablet (`768px`) collapses 4-column grids to 2 columns; mobile (`390px`) stacks to 1 column with `20px` page margins. A strict `4px`/`8px` spacing rhythm separates component internals (`8px`–`16px`) from section-level breathing room (`48px`–`80px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface stepping** (`#FAF8F2` Ivory canvas → `#F3EFE5` Soft Cream bands → `#FFFFFF` White cards) paired with `1px` Soft Border (`#E9E2D5`) outlines and subtle warm ambient shadows (`0 8px 24px -6px rgba(41, 39, 35, 0.06)`). Heavy drop shadows and backdrop-blur glassmorphism are avoided.

## Shapes

Soft, welcoming corners reflect luxury stationery and architectural arches. Cards use `16px` (`lg`), buttons and inputs use `10px` (`DEFAULT`), pills and status badges use `full`, and image frames use `12px` (`md`) or `16px` (`lg`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are unhurried and tactile. Buttons, cards, and navigation links transition color, border, and subtle `translateY(-2px)` lift over `200ms` with `ease-out`. Modals and drawers enter over `280ms` with `cubic-bezier(0.2, 0, 0, 1)`. Only `transform`, `opacity`, and color properties are animated; `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, poised, and reassuring—like a seasoned Indian luxury wedding and event concierge. Avoid hype, buzzwords ("elevate", "seamlessly", "reimagine"), or robotic phrasing.
- **Capitalisation:** Title Case for primary display headlines and navigation links; Sentence case for descriptions, form labels, and helper text.
- **Terminology:** Always refer to the four services as *Food & Catering*, *Decoration*, *Lighting*, and *Sound System*. Always clarify that customers arrange their own venue and that EveNexa does not book venues.
- **Numbers & Currency:** Format Indian Rupee amounts with `₹` and Indian comma grouping (`₹1,80,000`, `₹18,000`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
