# Santa In Your Pocket: design reference

This is an annual holiday game, played every Friday for three weeks (Dec 4, 11 and 18 in 2026). It uses two existing slide types plus one small code change.

| File | Shows |
|---|---|
| `santa-event.jpg` | The countdown slide (`event` type with `"decor": ["snow", "lights"]`) |
| `santa-rules.jpg` | The rules slide (`value` type, using the new `label` field) |
| `value-label.diff` | The code change (one line in `templates.js`) |

## Code: optional `label` on the `value` type
- The small heading above the list is currently hard-coded as "What it looks like here". The diff makes it `slide.label || "What it looks like here"`, so existing value slides are unchanged.
- Add `"label"` to the `value` example in the comment at the top of `templates.js`.

## slides.json entries
Place all four right after the `"Christmas party"` event entry.

Three countdown slides, one per Friday:
- Each `event` slide hides itself after its date.
- `start` makes the next one appear the day after the previous game, so only one countdown shows at a time.
- On each Friday it shows "Today".
```json
{ "title": "Santa In Your Pocket - Dec 4", "type": "event", "tag": "Annual holiday game", "name": "Santa In Your Pocket",
  "date": "2026-12-04", "time": "Game ends at 3:00 PM", "note": "3 Santas go out Friday morning. Who's hiding one?",
  "decor": ["snow", "lights"], "duration": 12 },
{ "title": "Santa In Your Pocket - Dec 11", "type": "event", "tag": "Annual holiday game", "name": "Santa In Your Pocket",
  "date": "2026-12-11", "start": "2026-12-05", "time": "Game ends at 3:00 PM", "note": "3 Santas go out Friday morning. Who's hiding one?",
  "decor": ["snow", "lights"], "duration": 12 },
{ "title": "Santa In Your Pocket - Dec 18", "type": "event", "tag": "Annual holiday game", "name": "Santa In Your Pocket",
  "date": "2026-12-18", "start": "2026-12-12", "time": "Game ends at 3:00 PM", "note": "3 Santas go out Friday morning. Who's hiding one?",
  "decor": ["snow", "lights"], "duration": 12 },
```
The rules slide runs from now until the last game:
```json
{ "title": "Santa In Your Pocket - rules", "type": "value", "tag": "Santa In Your Pocket", "name": "How to play",
  "label": "Every Friday until Dec 18", "start": "2026-11-30", "end": "2026-12-18",
  "examples": [
    "Got a Santa? Keep it in your pocket. Only one at a time.",
    "If someone asks, you must hand it over.",
    "No asking right back.",
    "Leaving the building? Pass your Santa to a coworker first.",
    "Holding a Santa at 3:00 PM? Bring it to Jamie for a prize!"
  ], "duration": 15 }
```
The `value` type shows at most 5 list items, so keep the rules to 5.

## Next year
Copy the four entries and change the dates: each `date`, each `start`, the rules slide's `start`/`end`, and the `label`.
