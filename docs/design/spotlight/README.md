# Spotlight slide (`spotlight`): design reference

Approved: a 60-second "Core Values Spotlight" recognising one employee. The first use is Ben Stamatovski. It's a new, reusable slide type.

| File | Shows |
|---|---|
| `spotlight.mp4` | The full 60-second pass |
| `spotlight-scene1.png` | Scene 1: the reveal |
| `spotlight-scene2.png` | Scene 2: the story |
| `spotlight.html` | **Layout and motion spec** (standalone prototype). Serve the repo root and open `/docs/design/spotlight/spotlight.html`; `?t=45` freezes it at 45 s. Match its sizes, colours and timings. Rebuild it properly as a type; don't copy the prototype's structure. |

## Data
```json
{
  "title": "Core values spotlight - Ben Stamatovski",
  "type": "spotlight",
  "name": "Ben Stamatovski",
  "thanks": "Thank you for living our values.",
  "story": "Volunteered to count the machines at *Novy* and *NASG* to help out Jamie.",
  "values": [
    { "name": "We Help", "line": "We go above and beyond for customers and colleagues." },
    { "name": "We Partner", "line": "We work together to solve problems." }
  ],
  "duration": 60
}
```
| Field | Rule |
|---|---|
| `name` | The employee. Scene 1 shows it in the big gold title, scene 2 in the kicker. If the name is wider than about 1640 px at 200 px, step the size down (200 → 180 → 160 → 140). |
| `thanks` | The line under the name. Default "Thank you for living our values." |
| `story` | What they did. `*…*` is gold. |
| `values` | 1–3 entries. Each gives a badge on scene 1 (★ + name) and a card on scene 2 (name + `line`). Use the wording from the company-values slides. With 3, the cards go in 3 columns. |
| `duration` | The whole slide. **Each scene gets half** (60 → 30 s + 30 s). |
| `kicker` | Optional. Default "Core Values Spotlight". |
| `border` | Optional: `"sweep"` (default) or `"static"` (no rotation, for slow TVs). |

## Look (1920×1080)
- **Background:** radial gradient `ellipse 1100×800 at 50% 38%: #1A4785 → #0E2A56 (45%) → #071733`. A large star outline (1250 px, `#F2C14E` at 7% opacity) sits behind everything, centred at (50%, 44%).
- **Gold:** gradient text `170deg, #FFE7A3 5% → #F2C14E 50% → #C8901A 100%`. Flat accent `#E9B949`. Gold is reserved for special slides; it is not a brand colour.
- **Border (on for the whole slide):** a rounded gold frame with a light sweeping around it, which follows the rounded corners exactly.
  - **Frame:** a ring inset 16 px, 11 px thick, radius 24. It is made by masking an element to just its border area (`padding: 11px` with `mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)`, `mask-composite: exclude`, plus the `-webkit-` versions).
  - **Sweep:** inside the ring, a 2400×2400 child with `conic-gradient(from 0deg, rgba(242,193,78,.45) 0–220deg, #FFE7A3 320deg, #fff 350deg, back to .45 at 360deg)` rotates once every **12 s** (`linear`, infinite). Only the ring shows, so the highlight sweeps around the frame.
  - Use `will-change: transform` and `backface-visibility: hidden` on the rotating child (and `will-change` on the ring) so it gets its own GPU layer.
  - Don't use straight edge strips: they don't follow the rounded corners.
  - **Fallback:** support `"border": "static"` on the slide, which shows the same ring with no sweep (the flat .45 gold, plus a soft highlight fixed at the top right). Use it if the sweep stutters on the Fire Sticks. Default `"sweep"`.
- **Logo:** the Ramstar reverse logo at the bottom right (right 80, bottom 50, 220 px, no box), above the frame.

**Scene 1: the reveal** (centred column)
- **Kicker:** Barlow Condensed 700, 34 px, letter-spacing .32em, uppercase, `#E9B949`, with 90×2 px gold hairlines either side.
- **Name:** Barlow Condensed 800, 200 px, line-height 0.9, uppercase, gold gradient, margin-top 40.
- **Thanks line:** Barlow 500, 48 px, `#D6DDEA`, margin-top 34.
- **Badges:** margin-top 56, gap 28. Each is a pill with a 3 px gold border on `rgba(7,23,51,.55)`, Barlow Condensed 800, 46 px, uppercase, with a gold ★.
- **Light rays** behind the name: a repeating conic gradient (5° gold `rgba(255,231,163,.10)` / 10° gap), masked to a radial fade, centred at (50%, 40%). It rotates 22° slowly over the scene and fades in and out with the scene.

**Scene 2: the story** (left-aligned, vertically centred, left/right padding 120)
- **Kicker:** "Why **{name}** is on the screen". Barlow Condensed 700, 38 px, letter-spacing .3em, gold, with the name in white 800.
- **Story:** Barlow 700, 92 px, line-height 1.1, max-width 1640, margin-top 30. Accent words in flat gold `#F2C14E`.
- **Cards:** a 2-column grid, gap 44, width 1680, margin-top 70.
  - Each card: `#163A72`, 3 px `#3B5C93` border, radius 18, padding 44/50.
  - Value name: Barlow Condensed 800, 80 px, uppercase.
  - Line: Barlow 500, 44 px, `#D6DDEA`.
  - When a card is "earned", a gold border with an inner glow (`0 0 40px rgba(242,193,78,.35) inset`) fades in, and an 80 px gold ✓ disc pops in at the top right.

## Timeline (times relative to each scene's start; scene length = duration ÷ 2)
**Scene 1:** fades in over the first ~0.6 s.
- Kicker at 1.2 s, name at 2.2 s, thanks at 3.4 s, badges at 4.6 s and 5.2 s.
- Each element rises 34 px and fades in over 0.9 s (`cubic-bezier(.22,1,.36,1)`).
- The rays fade in over the first ~2 s.

**Crossfade:** 1.2 s at the halfway point.

**Scene 2:**
- Kicker at 1.0 s, story at 1.8 s, cards at 3.6 s and 4.1 s.
- Card 1 is earned at 5.6 s and card 2 at 7.8 s (glow fade plus a ✓ scaling .4 → 1 over 0.5 s). Further cards follow every 2.2 s.

**General:**
- Transform and opacity only. Animations run only while the layer is visible (`.layer.is-visible`).
- No progress-bar change is needed, but no mid-slide beat either: the scene change is the moment.
- **Reduced motion:** no rises, rays or sweep (static border). Show scene 1 complete, then cut to scene 2 complete at the halfway point.
