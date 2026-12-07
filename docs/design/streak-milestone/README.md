# Streak milestone slide (`streak-milestone`): design reference

Approved: option A ("steel" motion). This is a new slide type for big streak milestones. First use: the MFG Team's 10 weeks in a row of on-time delivery.

| File | Shows |
|---|---|
| `streak-milestone.html` | **Layout and motion spec.** A standalone prototype: serve the repo root and open `/docs/design/streak-milestone/streak-milestone.html`. Match its sizes, colours and timings. Rebuild it properly as a type in `templates.js` / `templates.css`; don't copy the prototype's structure wholesale. |
| `streak-milestone.mp4` | The full animation |
| `streak-milestone-final.png` | Final state |
| `streak-milestone-mid.png` | Mid-animation: the cut line passing through Week 5 |

## Data
```json
{
  "title": "MFG 10-week on-time milestone",
  "type": "streak-milestone",
  "tag": "MFG Team · On-time delivery",
  "headline": "Ten weeks.\n*Every target hit.*",
  "sub": "Ten straight weeks of on-time delivery. Way to go, team!",
  "count": 10,
  "unit": "Week",
  "label": "Weeks in a row",
  "start": "2026-12-07",
  "end": "2026-12-13",
  "duration": 12
}
```
| Field | Rule |
|---|---|
| `headline` | `\n` breaks the line; `*…*` is the gold accent (same idea as `withAccent`, but gold `#F2C14E` instead of orange). |
| `count` | Number of chips, and the big number. 1–15, five chips per row (so 15 is three rows). Above 15: `console.warn`, and show 15 chips. |
| `unit` | Chip label prefix: "Week 1", "Week 2", … Default "Week". |
| `label` | The line under the big number. Default "Weeks in a row". |

## Layout (1920×1080, navy `#0E2A56`)
- **Left column** (left 120, top 110, width 1080):
  - Tag: the standard orange tag.
  - Headline: Barlow Condensed 800, 120 px, line-height 0.95, uppercase, margin-top 34.
  - Sub: Barlow 500, 40 px, `#D6DDEA`, margin-top 22.
  - Chip grid: margin-top 56, 5 columns of 186 px, gap 22.
- **Chip:** 118 px tall, radius 16, 3 px border `#3B5C93`, fill `#163A72`.
  - "WEEK n": Barlow Condensed 700, 26 px, letter-spacing .1em, `#AFC0DA`.
  - ✓: Barlow Condensed 800, 46 px, `#AFC0DA`.
  - Gold state: gradient `160deg, #FFE08A → #F2C14E (45%) → #C8901A`. Label text `#5A3D00`, check navy.
- **Big number** (right 110, top 150, width 560, centred):
  - Number: Barlow Condensed 800, 470 px, line-height 0.82, the same gold gradient clipped to the text.
  - Label: Barlow Condensed 800, 64 px, letter-spacing .14em, uppercase, white, margin-top 18.
- **Background star:** a large star outline, white at 10% opacity, top right (right -140, top -120, 900 px).
- **Logo:** the Ramstar reverse logo at the bottom right (right 80, bottom 50, 220 px wide, no box), the same as every slide. Nothing overlaps it.
- **Gold is reserved for milestones.** It is not a brand colour, so use it only on this type.

## Motion (transform and opacity only: the Fire Stick rule)
1. Tag, headline, sub and the chip outlines use the standard `t-in` entrance.
2. **Chips turn gold one at a time,** starting 1.2 s after the slide appears, one every 0.35 s:
   - Each chip's gold layer slides in from the left over 0.5 s (`cubic-bezier(.65,0,.35,1)`).
   - It is a clipping wrapper at `translateX(-100%) → 0`, with the content counter-sliding `100% → 0`, so the text never squashes or stretches.
   - A 4 px white "cut line" with a soft warm glow (`0 0 14px 4px rgba(255,236,170,.85)`) leads the edge across the chip, then fades out at the right edge.
   - No scale, no bounce, no shine.
3. **The big number** rises 40 px into place and fades in over 0.8 s (`cubic-bezier(.22,1,.36,1)`), 0.5 s after the last chip starts. "Weeks in a row" fades in 0.5 s later.
4. **Timing scales with `count`:** the number follows the last chip, whatever the count.
5. Animations run only while the layer is visible (`.layer.is-visible …`, like the birthday decor), so they start when the slide does.
6. No mid-slide beat: this sequence is the slide's moment.
7. **Reduced motion:** show the final state (all chips gold, number shown) with no animation.

## Scheduling
`start`/`end` keep it to milestone week. While it runs, set the regular `"MFG on-time shout-out"` to `"enabled": false` so the streak isn't shown twice.
