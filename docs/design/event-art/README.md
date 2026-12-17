# Event slide: optional `art` graphic beside the title

Approved: the Christmas Pajama Day slide (`pajama-day.png`, rendered with the live code plus `event-art.diff`).

| File | What it is |
|---|---|
| `pajama-day.png` | The approved look |
| `event-art.diff` | **A working patch** against the current `templates.js` / `templates.css`. It produced the image. Apply it as is. |
| `../../../slides/pj/ugly-sweater.svg` | The sweater graphic (original artwork, SVG, 400×380 viewBox) |

## What it adds
- `"art": "slides/…"` on an `event` slide puts that image to the right of the title (the title and image sit in a flex row, vertically centred, 48 px gap).
- The image is 340 px wide, keeps its aspect ratio, and has a soft drop shadow (`drop-shadow(0 10px 18px rgba(0,0,0,.35))`).
- It enters with the title using the normal `t-in` sequence. Snow falls behind it, as with the rest of the panel.
- No `art` means no change: every existing event slide renders exactly as before.

## Clean-up versus the diff
- Preload the art in the event type's `load()` (use the existing `preload()`), so it never pops in late. If it fails to load, skip the image with a `console.warn` rather than skipping the slide.
- Add `"art"` to the event example in the comment at the top of `templates.js`.

## slides.json entry
Place it directly after the "Spago's lunch" event entry (that slide has already dropped out after Dec 16).
```json
{
  "title": "Christmas pajama day",
  "type": "event",
  "tag": "Dress code: cozy",
  "name": "Christmas Pajama Day",
  "art": "slides/pj/ugly-sweater.svg",
  "date": "2026-12-23",
  "time": "Wear your coziest PJs to work!",
  "note": "Ugly, plaid or matching sets all welcome.",
  "decor": ["snow", "lights"],
  "duration": 10
}
```
It counts down to Wed, Dec 23, shows "Today" on the day, and hides itself afterwards.
