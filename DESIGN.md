# Sub Below: design

Taken from the source as built. Main files: `src/styles.css` (interface), `src/game/looks.ts` (canvas
colors), `src/game/craft.ts` (vessels), `src/game/render.ts` (scene), `src/ui/` (components).

## Overview

A small arcade game for all ages. The picture is flat cut paper: a warm sky, a deep blue-green sea and
simple shapes with no outlines. Your submarine is the only orange vessel. Every enemy is steel blue with a
pink light or a pink waterline. The interface stays out of the picture: solid dark panels at the edges,
one filled action per view.

The title is part of the scene. "Sub" stands above the waterline and "Below" is under it. `Menu.tsx`
measures the second word and `Session.setWaterline` moves the sea there, at every size and while the menu
scrolls. That arrangement belongs to the first screen only. Everything else below is system-wide.

## Colors

Notation is hex everywhere, because the canvas and the CSS share values. Primitives (`--ink-*`, `--sand-*`,
`--coral-*`, `--pink-400`) are declared once in `:root` of `src/styles.css`. Components use only the roles:

| Role | Value | Job |
| --- | --- | --- |
| `--color-bg` | `#081526` | Page behind the canvas |
| `--color-surface` | `#0e2238` | Level rows, icon buttons, dialogs |
| `--color-surface-raised` | `#1a3752` | Chosen level, neutral buttons, key hints, decoy charge |
| `--color-border` | `#6d8aa6` | Ring of an unchecked radio button |
| `--color-text` | `#fff3df` | Text and icons |
| `--color-text-muted` | `#c9d3da` | Summaries, gauge labels, dialog terms |
| `--color-action` | `#ff6b4a` | The one primary action, the chosen level, the Fire button |
| `--color-action-hover` | `#ff8468` | Primary action under a mouse or finger |
| `--color-action-text` | `#081526` | Text on the action color |
| `--color-focus` | `#fff3df` | Focus ring |

The status panel and notices use `rgb(8 21 38 / 0.82)`, the page color with some sea showing through.

Canvas colors with a fixed meaning are in `INK` (`looks.ts`): `you` `#ff6b4a`, `light` `#fff3df` (your
torpedoes, aim and noise circle), `danger` `#ff7ab0` (enemy torpedoes, alerts, blast circles) and a `steel` ramp
for enemies. Color is never the only sign: alerted crews also show an exclamation mark, homing torpedoes have a
ring, targets get brackets.

`PALETTES` in the same file holds the four looks (`dawn`, `dusk`, `storm`, `night`): three sky stops, three water
stops, sun or moon, far islands, ridge, seabed, light shafts, wave height, stars and rain. A look changes the
scene only. Measured contrast is in `VALIDATION.md`.

## Typography

| Family | Files | Used for |
| --- | --- | --- |
| Big Shoulders Stencil, variable 100 to 900, used at 800 | `src/fonts/big-shoulders-stencil-latin.woff2` | Title, dialog headings, final score |
| Barlow 400 and 600 | `src/fonts/barlow-latin-400-normal.woff2`, `barlow-latin-600-normal.woff2` | Everything else, and points on the canvas |

Both are Latin subsets under the SIL Open Font License (texts beside the files). Fallback is `system-ui`.

| Token | Size | Role |
| --- | --- | --- |
| `--text-small` | 14px | Gauge labels, level summaries, key hints |
| `--text-body` | 16px, line height 1.5 | Default |
| `--text-lead` | 20px, line height 1.4 | Intro sentence, Start, Fire, notices |
| `--text-heading` | 32px, line height 1.1 | Dialog heading |
| `--text-score` | 56px, line height 1 | Final score |
| `--text-title` | 92 to 184px by viewport, line height 0.86 | Title |

Numbers that change use `tabular-nums`. The intro is capped at 34rem and uses `text-wrap: pretty`; headings and
notices use `balance`. Sentence case everywhere except names of levels.

## Layout

Spacing steps are `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32px). `--edge-*` tokens keep controls 12 to 16px
from the screen edge and clear of notches. The canvas always fills the window, and the page never scrolls.

| Condition | First screen |
| --- | --- |
| Default | One column: title, sentence, Start, level list. The menu scrolls inside itself when the list is long |
| 54rem and wider | Two columns, levels on the right (25rem), bottom edges aligned, 72rem maximum |
| 38rem and wider with less than 30rem height | Two columns from the top, smaller sentence |

| Input | During play |
| --- | --- |
| Mouse and keyboard | Status panel bottom left, Decoy with its key hint bottom right |
| Touch (`data-touch` on `.hud`) | Status panel top left, round Decoy and Fire bottom right, stick appears under the other thumb |

The panel is 2 by 2 gauges, and one row of 4 from 46rem. Sound and pause are always top right. Under 30rem height,
dialogs widen and their buttons sit in a row.

The canvas scale is `sqrt(width * height / 620000)`, held between 0.72 and 2.2, so every screen shows a similar
amount of sea (`Renderer.resize`). The camera keeps the surface in view until you dive well below it.

## Elevation and depth

Flat. There are no shadows. Order comes from tone: sea, translucent panel, surface, raised surface. Dialogs dim
the game with `rgb(8 21 38 / 0.6)`. The chosen level has an inset 2px ring in the action color.

## Shapes

`--radius-control` (12px) for buttons, rows, panels and notices. `--radius-panel` (16px) for dialogs. Touch action
buttons and radio buttons are circles. Vessels are capsules and straight-sided polygons.

## Components

| Component | Source | Notes |
| --- | --- | --- |
| Button | `.button`, `.button.primary` | 48px high (Start 56px). Hover changes the fill, press scales to 0.96, disabled is dimmed. One `primary` per view. May hold a `kbd` |
| Icon button | `.icon-button`, icons in `src/ui/icons.tsx` | 44px square. Needs an `aria-label`. Icons are 24px with a 2px stroke in `currentColor` |
| Level row | `.level` in `Menu.tsx` | A native radio button inside a label. States: chosen, focused, hover, and disabled for a level with an error |
| Gauge and pips | `Hud.tsx` | Label over value. Pips carry a text such as "3 of 4" |
| Action | `.action` in `Hud.tsx` | Decoy fills up while it recharges (`aria-disabled` until ready). Fire exists only for touch |
| Notice | `.notice` | A polite status region that fades. One at a time |
| Dialog | `Dialog.tsx` | Native modal `dialog`. Focus starts on the heading. Escape works only when `onEscape` is given |

Focus is a 3px ring with a 3px gap. Transitions last 150ms or less and name their properties. With reduced motion
the menu scene stands still, the screen does not shake and transitions are off. Forced colors get borders.

## Do and don't

- Keep orange for the player and for the one main action. Keep pink for danger.
- Put new text on `--color-surface` or the translucent panel, not on open water, unless you measure it.
- Reuse the six sizes. There are no small capitals and no wide letter spacing.
- Never cover the surface line during play. Ships are the targets.
- To add a view: render it in `App.tsx`, start from `Dialog` or `.panel`, use `.button` with one `primary`, and
  take space from `--space-*`.
- To add a look: add it to `PALETTES`, to `LOOKS` in `tools/level-rules.mjs` with its type, and to `LEVELS.md`.
