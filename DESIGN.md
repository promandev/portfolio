---
name: Portfolio
description: A cockpit for reading one engineer's work, in amber on near-black, with cyan for the one thing to press.
colors:
  void: '#05080d'
  surface: '#0d1520'
  surface-raised: '#101b29'
  surface-lit: '#2a1c08'
  line: '#4a3a20'
  line-strong: '#a07a3c'
  ink: '#f4efe6'
  ink-soft: '#d8cfbf'
  ink-meta: '#b0a48f'
  cyan: '#00f0ff'
  amber: '#ff9e00'
  amber-ink: '#ffd591'
  signal-red: '#ff4a3d'
  signal-green: '#4dff7c'
typography:
  display:
    fontFamily: 'Rajdhani, ui-sans-serif, system-ui, sans-serif'
    fontSize: '3rem'
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: '0.01em'
  body:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.625
  meta:
    fontFamily: 'JetBrains Mono, ui-monospace, monospace'
    fontSize: '0.875rem'
    fontWeight: 400
rounded:
  none: '0px'
spacing:
  gap: '1.25rem'
  plate-x: '1.5rem'
  plate-y: '2rem'
components:
  button-primary:
    backgroundColor: '{colors.cyan}'
    textColor: '{colors.void}'
    height: '2.75rem'
    padding: '0 1.25rem'
  button-secondary:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink}'
    height: '2.75rem'
    padding: '0 1.25rem'
  chip:
    backgroundColor: '{colors.void}'
    textColor: '{colors.ink}'
    padding: '0.25rem 0.625rem'
---

# Design system

## Overview

The site reads like the instruments of a flight deck: dark plates with cut corners, amber lines
and labels, one cyan control that stands out. Behind the plates there is a scene (a trench flown as
the page scrolls, a globe on the first view) that never carries information: everything it shows is
also in the text in front of it.

- Dark only.
- Content first: the experience is readable before, and without, any effect.
- Effects are opt-out by the system setting: reduced motion removes the boot sequence, the 3D, the
  text scramble, the scan of the plates and the pulse of the contact button.

## Colors

A warm near-monochrome on a blue-black, with two signals.

- **Void** (`#05080d`): the page, and the backing of anything that sits over the scene.
- **Surface** (`#0d1520`, `#101b29`, `#2a1c08`): plates, raised controls, lit states.
- **Ink** (`#f4efe6`, `#d8cfbf`, `#b0a48f`): titles, running text, secondary detail.
- **Amber** (`#ff9e00`, `#ffd591`): frames, focus outlines and labels.
- **Cyan** (`#00f0ff`): the primary action and the active state.
- **Signal red and green** (`#ff4a3d`, `#4dff7c`): status lamps and the position marker.

Text never goes straight onto the scene: it has a plate or a dark backing under it.

## Typography

- **Rajdhani** 600 and 700: titles, section legends and buttons, mostly uppercase with wide
  tracking.
- **Barlow** 400 and 600: running text, at most 65 characters wide.
- **JetBrains Mono**: dates, stack names and instrument readouts, with tabular figures.

## Layout

- Three breakpoints and no others: `tablet` 48rem, `laptop` 64rem, `desktop` 90rem.
- One column on phones; the page shell stops at 90rem.
- Controls in the bottom corner (terminal, back to top) push `scroll-padding`, so a focused control
  is never left under them.
- Everything reflows down to 320 px wide with no sideways scroll.

## Elevation & Depth

No drop shadows. Depth comes from layers: the scene, then translucent plates (`glass` lets the
scene through, `steel` almost none), then controls with a 1px ring.

## Shapes

No rounded corners. Plates and buttons have bevelled corners, made with the `bevel` and
`bevel-ring` utilities: `--bevel` is 14px on plates, 10px on instruments and 8px on buttons.

## Components

The library lives in `packages/shared-ui` and is documented in Storybook.

- **HudFrame**: the plate. Two materials, `steel` and `glass`; `active` turns its frame cyan. A line
  of amber light crosses it once, the first time it comes into view.
- **Legend**: a section title between two amber rules; `scramble` deciphers it once on view.
- **Button**: `primary` (cyan, one per view) and `secondary`. At least 44px tall. The button that
  shows the contact details pulses a cyan halo and a glint until it is pointed at or focused.
- **TextField**: square field with a strong line; errors are written under it.
- **SectorCard**: a project as a row with a status lamp; `lit` marks the chosen one.
- **QueryConsole**: the terminal in the corner; a dialog, full screen on phones.

Focus is always a 2px amber outline, or a void one inside the cyan button.

## Do's and Don'ts

- Do give every text over the scene a backing, and check it on the rendered pixels.
- Do keep decoration `aria-hidden` and out of the tab order.
- Do write every visible text in the message catalogs, in Spanish and English.
- Don't use cyan for anything that is not actionable or active.
- Don't add information that only exists in the 3D or in an animation.
- Don't use franchise names or emblems in visible text or ornament.
- Don't invent figures, levels or percentages to fill an instrument.
