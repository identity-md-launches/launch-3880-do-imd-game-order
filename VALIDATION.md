# Validation

Checked on 25 December 2026 against the final `dist/`, served from a subfolder over HTTP, in headless
Chromium 161 on Linux with software rendering (2 cores). The scripts that drove the browser were temporary and
are not part of the repository. `npm test` and `npm run build` are.

## Scope

The whole product: first screen, play, pause, results, levels and the level tool. One theme, English only.

## Commands

| Command | Result |
| --- | --- |
| `npm run build` | Pass: `tsc --noEmit` clean, `ok: 4 levels`, Vite build |
| `npm test` | 13 of 13 pass |
| `node tools/validate-level.mjs` on each level | `ok`, exit 0. Broken and missing files: problem named, exit 1 |
| Design probe `taste.mjs` (320, 390, 1440 wide, reduced motion) | 16 of 16 pass |

## Played in the browser

- **Full rounds in real time.** First Patrol won with keyboard at 1280x800 (1:23, 4,880 points) and with
  touch at 390x844 (1:34, 4,205 points), using real key and touch events. A script chose the moves. Mouse steering was
  played for 50 seconds on First Patrol and 58 seconds on Cold Layer, without finishing.
- **Fast-forwarded in the shipped page**, then used normally: win, loss, next level, best score, long night.
- **Controls:** tab order, Start with Enter, D, Space, Shift, Escape, P, M, R, focus in and after dialogs, a stray
  Space on the result, pause when the window loses focus.
- **Rules of the order:** the first screen requests only `levels/index.json`. No audio context exists before
  the first action. No links, no outside requests, no page scroll. The game plays in a frame. It plays with storage blocked.
- **Bad data:** a level that fails the checks is skipped, named, and marked in the list. Bad list entries are left out.
- **Sizes viewed:** 320x568, 360x640, 390x844, 844x390, 768x1024, 900x700, 1000x700, 1440x900, 2560x1300.
- **Difficulty**, by simulated captains that differ in reaction time and dodging, 16 rounds each: the slowest one, which
  never dodges, won First Patrol 16 times, Cold Layer 15 and Broken Ridge 3. Doing nothing loses on every level.

## Better Interface review

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked | Native buttons, radio buttons and dialog. Keyboard walk, focus ring viewed on Start and on a level. Targets 44px or more (radio buttons use their whole row). Reduced motion run |
| Layout | Checked | Sizes above, no overflow at 320 |
| Writing | Checked | All labels and messages read in the source |
| Typography | Checked | Six sizes, two families, three weights. Fonts bundled |
| Colors | Checked | Contrast measured, below |
| UI | Checked | States viewed: chosen, focused, disabled level, recharging decoy, dialogs. Hover, press and forced colors read in the source only |

### Contrast

| Pair | Lowest ratio |
| --- | --- |
| Text on surface, on raised surface | 14.67, 11.18 |
| Muted text on surface, on raised surface | 10.59, 8.07 |
| Text on the action color | 6.51 |
| Status panel over the brightest sky: text, muted text | 10.35, 7.47 |
| Intro sentence over the sea, sampled from the canvas at seven sizes | 5.30 |
| "Choose a level" over the scene, sampled at seven sizes | 4.77 |

The cream wave line crosses the foot of "Sub" on purpose. The title has no reliable single ratio there.

### Findings, all fixed

| Severity | Where | Finding | Fix |
| --- | --- | --- | --- |
| High | `src/styles.css` `.hud:not([data-touch]) .panel` | The status panel covered ships, which are the targets | With a mouse it sits at the bottom left |
| High | `src/game/render.ts` `follow` | At medium depth the view cut off ships and their alert marks | The camera holds on to the surface until a deeper dive |
| Medium | `src/ui/App.tsx` focus effect | After resuming with Escape, focus fell to the page | The canvas takes focus once the dialog is gone |
| Medium | `src/game/render.ts` `drawMenu` | The submarine crossed the intro sentence on wide screens | It moves in the gap between title and levels |
| Medium | `src/game/looks.ts` `dusk` | "Choose a level" measured 4.28 at 900 wide | Darker horizon, now 4.77 |
| Low | `src/game/render.ts` `popupText` | Points could appear under the status panel | Kept below it |

## Not checked

- Real phones, Safari, Firefox, a screen reader session, and native 200% zoom.
- Sound was not listened to. The audio context was seen to start after the first action and to stay absent before.
- Frame rate on real graphics hardware. With software rendering and two browsers sharing two cores it averaged 40
  frames per second at 1280x800 and 47 at 390x844. Script time per drawn frame was 1.4 ms at the 95th percentile.
  The game lowers its resolution when frames keep arriving late.
- `og:image` is a relative address, because the site's final address is not known. Some link previews need a full one.
- The menu scene moves without its own stop button. It stands still when the system asks for reduced motion.

Complete for the stated scope, with the limits above.
