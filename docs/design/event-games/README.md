# Event slide "games" style: design reference

Approved for the Ramstar Olympics countdown: a prestigious, ceremonial look for the existing `event` type. It's an optional style, so it can be reused for other formal events.

| File | Shows |
|---|---|
| `event-games.png` | **The approved look** (final state) |
| `event-games.mp4` | Motion |
| `event-games.html` | **Layout and motion spec** (standalone prototype). Serve the repo root and open `/docs/design/event-games/event-games.html?v=a&deco=star`. Only `v=a&deco=star` is approved; ignore the other options in the file. Rebuild it properly inside the `event` type; don't copy the prototype's structure. |

## Data
```json
{
  "title": "Event countdown",
  "type": "event",
  "style": "games",
  "tag": "The 2027 Games",
  "name": "Ramstar\n*Olympics*",
  "date": "2027-06-21",
  "duration": 10
}
```
- `"style": "games"`: optional. Without it (or with any other value) the event slide is unchanged.
- `tag`: shown as the gold kicker. Default "Save the date".
- `name`: `\n` breaks the line; `*…*` is gold (gradient text).
- `time`, `location`, `note`: optional, as today. The Olympics entry leaves them out, and the slide shows the date only. If present, show them centred under the date in the normal event sizes.
- **Date line includes the year** in this style ("Monday, June 21, 2027"), because these events are far out.
- Countdown, "Today" on the day and hiding after the date all work as today. `decor` still works if someone adds it.

## Layout (1920×1080)
**Left area** (x 0–1220, navy `#0E2A56`): everything is centred horizontally and vertically in this area.
1. **Kicker:** Barlow Condensed 700, 32 px, letter-spacing .32em, uppercase, `#E9B949`. A 70×2 px gold hairline on each side, fading outward, 22 px gap.
2. **Name:** Barlow Condensed 800, 170 px, line-height 0.9, uppercase, white, margin-top 30. Accent words use a gold gradient (`170deg, #FFE7A3 5% → #F2C14E 50% → #C8901A 100%`, clipped to the text).
3. **Rule:** 560×3, centred, gold fading out at both ends, margin 40 above / 36 below.
4. **Date:** Barlow 600, 52 px, white.

**Star watermark** behind the left text:
- A five-point star outline (the same star shape as the other slides), 980 px wide, centred at (610, 540).
- Stroke `#F2C14E` at 10% opacity, width about 12 px at that size, round joins.
- It sits behind the text and never overlaps the right panel.

**Right panel** (x 1220–1920, 700 px wide):
- **Background:** radial gradient `ellipse at 50% 42%, #173F7C → #081A38 (70%)`, with a 2 px vertical gold hairline on its left edge (fading at the top and bottom, inset 90 px).
- **Laurel wreath:** gold, 600×600, centred in the panel both ways (centre y 540). Two mirrored branches of pointed leaves along a 250 px-radius arc, from the bottom (100°) up to the top (245°). There are 9 leaf pairs per side, each pair ±34° off the stem, shrinking toward the tips, plus a tip leaf. The stem is 5 px gold, with a small gold star at the bottom centre. Use inline SVG; the prototype's `laurel()` builds it.
- **Countdown inside the wreath:** the number in Barlow Condensed 800, 230 px, gold gradient text, then "Days to go" in 44 px, letter-spacing .2em, `#D6DDEA`. Centred on the wreath. On the day, show "Today" in the same gold style. "Day to go" when singular, as today.
- **Logo:** the Ramstar reverse logo at the bottom right (right 80, bottom 50, 220 px wide, no box), the brand rule for navy. Replace the event slide's white badge in this style only.
- **No orange panel or orange star** in this style.

## Motion (transform and opacity only)
- Left text: standard `t-in`-style rise, staggered: kicker, name, rule, date.
- Wreath: leaves grow in pair by pair from the bottom up (scale .3 → 1 plus fade, 0.5 s each, 0.06 s apart, both sides together).
- The number rises in with the text sequence.
- Keep the event slide's existing mid-slide beat on the number.
- **Reduced motion:** final state, no animation.
