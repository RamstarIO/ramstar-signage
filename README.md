# Ramstar Signage

https://ramstario.github.io/ramstar-signage/

Office TV slideshow for Ramstar. Five TVs around the building show a rotating set of branded slides (company values, safety, events, milestones, birthdays, upcoming holidays and core-values spotlights).

The whole system is a **static website**: one HTML page, one JSON playlist, and a folder of slide images. Each TV opens the page full-screen in a kiosk browser. Updating the screens means committing new images and editing the playlist; no one touches the TVs.

| | |
|---|---|
| **Owner** | Q (Data Analyst / Developer) |
| **Status** | Phase 1: public hosting, public-safe content only |
| **Hosting** | GitHub Pages (Phase 1) → Cloudflare Pages + Access (Phase 2) |
| **Players** | Amazon Fire TV Stick HD on the 4 non-smart TVs; 1 Roku TV (see [Hardware](#hardware)) |
| **Budget** | $0 software; hardware only |

---

## Contents

1. [How it works](#how-it-works)
2. [Repository layout](#repository-layout)
3. [Content rules (read before committing)](#content-rules-read-before-committing)
4. [Making a slide](#making-a-slide)
5. [The playlist: `slides.json`](#the-playlist-slidesjson)
6. [Welcome mode: `welcome.json`](#welcome-mode-welcomejson)
7. [Publishing to GitHub Pages](#publishing-to-github-pages)
8. [Hardware](#hardware)
9. [Setting up a Fire TV Stick](#setting-up-a-fire-tv-stick)
10. [Phase 2: moving to private hosting](#phase-2-moving-to-private-hosting)
11. [Troubleshooting](#troubleshooting)
12. [Roadmap](#roadmap)

---

## How it works

```
  Mac (design + git)                GitHub Pages                    Each TV
 ┌────────────────────┐  git push  ┌──────────────────┐   HTTPS   ┌──────────────────────┐
 │ Export slide PNGs  │ ─────────▶ │ index.html       │ ◀──────── │ Fire TV Stick        │
 │ Edit slides.json   │            │ slides.json      │           │  └ kiosk browser      │
 └────────────────────┘            │ slides/*.png     │           │     (full-screen)     │
                                   └──────────────────┘           └──────────────────────┘
```

`index.html` is the **player**. On each TV it:

1. Downloads `slides.json` and filters out slides that are disabled or outside their date window.
2. Shows each slide full-screen, with a crossfade, for its duration (default 10 s).
3. Preloads the next image before fading, so there is never a blank frame.
4. Skips any slide whose image is missing instead of stopping.
5. Re-reads `slides.json` every `refreshMinutes` (default 5), so pushed changes appear on every TV within minutes.
6. Reloads itself when new **code** is deployed. Each deploy publishes `version.json`, a fingerprint of `index.html` and the `.js`/`.css` files. When a TV sees it change (checked with every `slides.json` refresh), it waits `codeReloadMinutes` (default 10, so GitHub's caches have expired) and reloads. Code changes therefore reach every TV within about 15 minutes of the deploy, with no manual restart. Content changes (`slides.json`, `welcome.json`, photos) don't change the fingerprint and never cause a reload.
7. Also does a full page reload every `hardReloadHours` (default 6) as a backstop, which clears any browser memory build-up.
8. Keeps playing the last good playlist if the network drops.
9. Reads `welcome.json` every 30 s, and while [welcome mode](#welcome-mode-welcomejson) is on shows only the welcome screen.

All paths are relative, so the same files work on GitHub Pages, Cloudflare Pages, or a local test server.

---

## Repository layout

```
ramstar-signage/
├── index.html          # The player. Rarely changes.
├── templates.js        # Template slide types: birthdays, anniversaries, spotlight, milestone, value, event, safety, holidays, accountability, …
├── templates.css       # Their layouts (match the design canvas, 1920×1080)
├── weather.js          # Live weather slide: fetches ECCC data, builds the slide
├── weather.css         # Live weather slide layout (Design A, 1920×1080)
├── nfl.js              # NFL slides: scoreboard, standings, up next (reads nfl.json)
├── nfl.css             # NFL slide layouts (1920×1080)
├── welcome.js          # Welcome screen for visitors (welcome mode)
├── welcome.css         # Its layout (1920×1080)
├── ambient.css         # Ambient motion: star, progress bar, sheen, beats, party and holiday decorations, weather icons
├── slides.json         # The playlist. Changes whenever content changes.
├── welcome.json        # Welcome mode switch: on/off, guest, schedule
├── data/
│   └── accountability.json  # The accountability chart (feeds the six accountability slides)
├── slides/             # Slide images, 1920×1080 PNG
│   ├── baby/           # Photo-game photos, named by date (2026-10.jpg), never by person
│   ├── 00-test.png     # "Signage is working" test slide
│   ├── bg-navy.png     # Text-free dark background for overlays
│   └── bg-light.png    # Text-free light background for overlays
├── assets/
│   ├── ramstar-logo.png          # Original colours, for light backgrounds
│   └── ramstar-logo-reverse.png  # White outline and star, for navy
├── scripts/
│   ├── build-nfl.mjs   # Builds nfl.json from ESPN (run by the workflow, not on the TVs)
│   ├── people_month.py # Prints a month's birthdays + anniversaries entries from HR's spreadsheet
│   └── resize_photo.py # Shrinks a photo for the photo-game slide and strips its metadata
├── docs/design/        # Approved design references (welcome/, value/, …); not loaded by the TVs
├── tests/              # Saved data for testing slides offline (weather, NFL)
├── .github/workflows/
│   └── pages.yml       # Deploys the site to GitHub Pages; rebuilds nfl.json every 15 min
├── .gitignore
└── README.md
```

**Separation of concerns:** code (`index.html`), data (`slides.json`) and content (`slides/`) live in different files. Routine content updates never touch the code.

---

## Content rules (read before committing)

> **Phase 1 is public.** A GitHub Pages site can be opened by anyone with the URL, whether or not the repository is private.
> **Git history is permanent.** A file that is committed and then deleted can still be recovered from the history, forks and caches.

Until Phase 2 is live, only commit content you would be comfortable putting on the company website.

| ✅ OK in Phase 1 | ❌ Wait for Phase 2 |
|---|---|
| Company values | Employee names, birthdays and work anniversaries |
| Safety reminders and tips | Customer or supplier names and logos |
| Company-wide events (no personal details) | Sales figures, margins, pricing |
| Milestones stated generally ("100,000th cut!") | Anything from P21 or internal reports |
| Holidays and general announcements | Photos of identifiable people |

This applies to the words in `slides.json` and `welcome.json` exactly as much as to images: names typed into a `birthdays`, `anniversaries` or `spotlight` slide are just as public.

If something sensitive is committed by mistake, deleting it is **not** enough. Treat it as already public, and ask for help cleaning the history before doing anything else.

---

## Making a slide

**Most slides don't need an image at all.** The eight Ramstar templates (Birthdays, Work Anniversaries, Spotlight, Milestone, Company Value, Event Countdown, Safety, Upcoming Holidays) are built into the player as [template slide types](#template-slide-types): you write the words in `slides.json`, and each part of the slide rises in one after another. Use an exported image only for a one-off design the templates don't cover. The rest of this section applies to those images.

### Specification

| Property | Value |
|---|---|
| Size | **1920 × 1080 px** (16:9) |
| Format | PNG |
| File size | Under ~1 MB each (large files slow the Fire Sticks) |
| On screen | 8–12 s per slide |
| Full loop | Under ~3 minutes, so people see new content often |

### Brand

| Token | Hex | Use |
|---|---|---|
| Ramstar Orange | `#F7941D` | Category tags, big numbers, accents |
| Ramstar Blue | `#194B98` | Secondary text, star watermark |
| Navy (ground) | `#0E2A56` | Dark slide backgrounds |
| Warm white | `#F4F2EE` | Light slide backgrounds |

- **Type:** Barlow Condensed (headlines) and Barlow (body), both free on Google Fonts.
- **Never put orange text on white.** It has about 2:1 contrast and washes out on a TV. Use orange as a fill with navy text, or as text on navy.
- **One message per slide**, readable in about 3 seconds from 3 m (10 ft) away. Headlines ≥ 100 px; nothing smaller than about 40 px.
- On navy, use the reverse logo (`assets/ramstar-logo-reverse.png`, white outline and star) with no white box. On light backgrounds, use the original `assets/ramstar-logo.png`. Never put the original directly on a dark background (its blue outline disappears).

### File naming

`NN-topic.png`, where `NN` is a two-digit number that sorts the files sensibly, for example `10-safety-ppe.png`, `20-event-fall-bbq.png`. Playback order comes from `slides.json`, not from the file names; the numbers only keep the folder tidy.

---

## The playlist: `slides.json`

```json
{
  "defaultDuration": 10,
  "refreshMinutes": 5,
  "hardReloadHours": 6,
  "moveTo": null,
  "slides": [
    { "title": "Safety - PPE", "src": "slides/10-safety-ppe.png" },
    { "title": "Fall BBQ", "src": "slides/20-event-fall-bbq.png",
      "start": "2026-10-01", "end": "2026-10-17", "duration": 12 },
    { "title": "Old slide", "src": "slides/30-old.png", "enabled": false }
  ]
}
```

### Top-level settings

| Key | Type | Default | Meaning |
|---|---|---|---|
| `defaultDuration` | number | `10` | Seconds per slide when a slide has no `duration`. |
| `defaultEffect` | string | `"none"` | `"zoom"` gives every slide a slow push-in unless the slide sets its own `effect`. |
| `refreshMinutes` | number | `5` | How often each TV re-reads this file. |
| `codeReloadMinutes` | number | `10` | After new code is deployed, how long each TV waits before reloading itself. Don't go below 10: GitHub Pages can serve the old files for up to 10 minutes. |
| `hardReloadHours` | number | `6` | How often each TV fully reloads the page anyway (a backstop). |
| `moveTo` | string or `null` | `null` | If set to a URL, every TV navigates there on its next refresh. Used once, for the [Phase 2](#phase-2-moving-to-private-hosting) switch. |
| `ambient` | object | all `true` | Switches for each ambient effect: `star`, `progress`, `sheen`, `beat`, `weatherIcons`. See [Ambient motion](#ambient-motion). |
| `slides` | array | `[]` | The playlist, in playback order. |

### Slide fields

| Key | Required | Meaning |
|---|---|---|
| `src` | ✅ | Path to the image, relative to the site root. |
| `title` | | Your label. Not shown on screen; used as alt text. |
| `duration` | | Seconds on screen. Overrides `defaultDuration`. |
| `start` | | First day to show, `YYYY-MM-DD`, inclusive. Or `YYYY-MM-DDTHH:MM` (TV local time, 24-hour) to start at a time of day; TVs pick it up within `refreshMinutes`. |
| `end` | | Last day to show, `YYYY-MM-DD`, inclusive. Or `YYYY-MM-DDTHH:MM` to stop at a time of day (exclusive: an `end` of `…T12:00` and a `start` of `…T12:00` hand over cleanly). |
| `enabled` | | `false` hides the slide without deleting it. |
| `moment` | | Typed slides only: `"sheen"`, `"beat"` or `"none"`. Overrides the slide type's mid-slide moment. See [Ambient motion](#ambient-motion). |
| `progress` | | `false` hides the progress bar while this slide is on screen (logo slides do this automatically). |
| `effect` | | `"zoom"` (slow push-in) or `"none"`. Overrides `defaultEffect`. |
| `overlay` | | Animated text on top of the image. See [Animation](#animation). |
| `takeover` | | `{ "from": "2026-11-11T10:59", "until": "2026-11-11T11:03" }` (local TV time, both required, `until` after `from`). The slide never plays in the rotation (so it needs no `start`/`end`); inside the window it interrupts every TV and is held, with no progress bar and `effect` defaulting to `"none"`, then the playlist resumes from the first slide. Beats welcome mode. Checked against the TV clock every 5 s. A bad window is ignored with a console warning. See `docs/design/takeover/README.md`. |

Date windows use each TV's local date, so an event slide can be scheduled weeks ahead and it removes itself after the event.

### Animation

Two optional ways to add motion. Both are per slide, and slides without them play exactly as before.

**1. Whole-slide zoom** works on any PNG, including ones with the text baked in. The image slowly pushes in (about 6%) for the whole time it's on screen:

```json
{ "src": "slides/10-safety-ppe.png", "effect": "zoom" }
```

**2. Text overlay (entrance animation).** The tag, title and body are real text on top of a **text-free background image**, and they rise in one after another: the tag at 0.5 s, the title at 0.85 s, the body at 1.25 s.

```json
{
  "src": "slides/bg-navy.png",
  "effect": "zoom",
  "overlay": {
    "tag": "Safety First",
    "title": "Lift with your *legs*",
    "body": "Ask for help or use the hoist for heavy loads."
  }
}
```

| Overlay key | Meaning |
|---|---|
| `tag` | The small orange category label. |
| `title` | The big headline. Wrap one phrase in `*asterisks*` to highlight it (orange on dark, blue on light). |
| `body` | One supporting line. |
| `theme` | `"light"` for navy text on a light background. Leave it out for white text on a dark background. |
| `align` | `"top"` to pin the text to the top instead of centring it vertically. |

Two ready-made backgrounds are included: `slides/bg-navy.png` (dark) and `slides/bg-light.png` (light, use with `"theme": "light"`). Both have the star watermark and logo badge, and no text.

Overlays are the fastest way to make simple slides: no design tool needed, just edit `slides.json`. Use a designed PNG when the slide needs a custom layout (big numbers, photos, lists of names).

Keep motion subtle. The screens are seen from the corner of people's eyes all day, and constant large movement becomes irritating fast. The player also honours a device's "reduce motion" setting.

### Template slide types

Each template from the design canvas is a slide type. The player builds it in HTML at 1920×1080, so the text is crisp on any screen and every part animates in: tag first, then the headline, then the details, about 0.3 s apart. Big numbers (milestone, safety) count up from zero.

```json
{ "type": "birthdays", "month": "October",
  "people": [ { "day": "3", "name": "Jane Doe" }, { "day": "14", "name": "Chris Martin" } ] }

{ "type": "anniversaries", "month": "October",
  "people": [ { "day": "Mon 5",  "name": "Pat Example",          "years": 12 },
              { "day": "Fri 9",  "name": "Jordan Sample",        "years": 10 },
              { "day": "Wed 14", "name": "Casey Placeholder",    "years": 1 },
              { "day": "Thu 15", "name": "Riley Demo",           "years": 3 },
              { "day": "Tue 20", "name": "Morgan Test",          "years": 20 },
              { "day": "Fri 23", "name": "Sam Fictional",        "years": 7 },
              { "day": "Mon 26", "name": "Taylor Mockup",        "years": 30 },
              { "day": "Fri 30", "name": "Alexandra Montgomery", "years": 2 } ] }

{ "type": "spotlight", "name": "Pat Example", "story": "Stayed late to help *the night shift* finish an order.",
  "values": [ { "name": "We Help", "line": "We go above and beyond for customers and colleagues." },
              { "name": "We Partner", "line": "We work together to solve problems." } ],
  "duration": 60 }

{ "type": "milestone", "number": "100,000", "label": "Cuts completed", "note": "This year. Thank you, team." }

{ "type": "value", "index": "1 of 5", "name": "We Partner",
  "examples": ["We bring the right people into a job early",
               "We share what we know, so nobody works alone",
               "We treat suppliers as part of the team",
               "We ask for help, and we offer it"] }

{ "type": "event", "name": "Fall BBQ", "date": "2026-10-17", "time": "12:00 PM",
  "location": "Shop floor", "note": "Burgers on us. RSVP to the front office." }

{ "type": "safety", "since": "2026-05-21", "tip": "Gloves on for every cut, even the quick ones." }

{ "type": "holidays",
  "holidays": [ { "date": "2026-10-12", "name": "Thanksgiving" },
                { "date": "2026-12-26", "name": "Boxing Day", "observed": "2026-12-28" } ],
  "shutdowns": [ { "name": "Winter shutdown", "from": "2026-12-24", "to": "2027-01-01",
                   "note": "Office and manufacturing" } ] }

{ "type": "logo", "intro": ["answer", "sweep", "drumroll", "curtain"], "duration": 10 }

{ "type": "photo-game", "title": "Guess the Baby", "photo": "slides/baby/2026-10.jpg",
  "rules": ["One guess per person", "Write your name and guess on a slip",
            "Drop it in the box at the front desk", "No hints from the baby in question",
            "First correct slip drawn wins a prize"],
  "closes": "Guesses close Fri, Oct 16 · 12:00 PM", "reveal": false, "answer": "", "winner": "" }

{ "type": "shoutout", "theme": "orange", "team": "MFG Team",
  "achievement": "Our Manufacturing Team hit its *on-time delivery targets* two weeks in a row!",
  "streak": { "done": 2, "unit": "Week", "next": "keep it going" },
  "message": "Your hard work, teamwork, and commitment are paying off.", "until": "2026-10-30" }

{ "type": "streak-milestone", "tag": "MFG Team · On-time delivery",
  "headline": "Ten weeks.\n*Every target hit.*",
  "sub": "Ten straight weeks of on-time delivery. Way to go, team!",
  "count": 10, "unit": "Week", "label": "Weeks in a row",
  "start": "2026-12-07", "end": "2026-12-13", "duration": 12 }

{ "type": "photo-feature", "photo": "slides/c4c/2026-pumpkins.jpg", "photoPosition": "30% 50%",
  "label": "Our Carve 4 Cancer entry", "logo": "slides/c4c/carve4cancer-logo.png",
  "headline": "Thank you,\n*Vanessa!*",
  "body": "Vanessa painted our witch and her bubbling cauldron for the Windsor Cancer Centre Foundation's Carve 4 Cancer fundraiser.",
  "partners": ["slides/c4c/wccf-logo.png"], "qr": { "src": "slides/c4c/vote-qr.svg", "caption": "Scan to vote" },
  "until": "2026-10-31", "duration": 12 }

{ "type": "results", "tag": "Carve 4 Cancer results", "photo": "slides/c4c/2026-pumpkins.jpg",
  "photoCaption": "Our entry", "number": "$15,072",
  "caption": "raised for the Windsor Cancer Centre Foundation", "note": "Thank you to everyone who voted and donated!",
  "categories": [ { "name": "Best Pumpkin · Online vote", "winner": "Team A", "runnerUp": "Team B" },
                  { "name": "Highest Fundraiser", "winner": "Team C", "winnerNote": "Over $1,000 in extra donations!" } ],
  "partners": ["slides/c4c/wccf-logo.png"], "until": "2026-11-13", "duration": 15 }
```

| Type | Fields (✅ = required) | Notes |
|---|---|---|
| `birthdays` | `people` ✅ (list of `day` + `name`), `month`, `decor` | `month` defaults to the current month. Up to 8 people; more than 4 switches to a tighter layout. `day` can be `"9"` or `"Sat 9"`. Each person stays on one line; a very long name is cut short with "…". `decor` is the background decoration (below). |
| `anniversaries` | `people` ✅ (list of `day` + `name` + `years`), `month`, `decor` | Work Anniversaries: the birthdays layout with "12 YEARS" / "1 YEAR" in orange under each name, and a small orange star after it on decade anniversaries only (10, 20, 30…). A person with no `years` just gets the name. Same rules as birthdays: up to 8 people, more than 4 switches to a tighter layout, names stay on one line and are cut short with "…". `decor` defaults to `"confetti"`. Typed in each month, like birthdays (or generated with `scripts/people_month.py`, below); no start dates needed. See `docs/design/anniversaries/README.md`. |
| `spotlight` | `name` ✅, `values` ✅ (1–3, each `name` ✅ + `line`), `story`, `thanks`, `kicker`, `border` | Core Values Spotlight: one employee recognised for living the company values, in gold on navy inside a rounded gold frame with a light sweeping round it (one lap every 12 s). It has **two scenes, each half of `duration`** (give it `"duration": 60` for 30 s + 30 s, with a 1.2 s crossfade at halfway). **Scene 1** shows the `kicker` (default `"Core Values Spotlight"`), the `name` big in gold, the `thanks` line (default `"Thank you for living our values."`) and a ★ badge per value, with slowly turning light rays behind. **Scene 2** shows "Why *name* is on the screen", the `story` (its `*accent*` words are gold) and a card per value (name + `line`; use the wording from the company-value slides), each "earned" in turn with a gold glow and a ✓. With 3 values the cards go in 3 columns; more than 3 are dropped with a console warning; with no `name` or no values the slide is skipped. `"border": "static"` keeps the frame but stops the sweep: use it if the sweep stutters on a TV. Fit: the name steps 200 → 180 → 160 → 140 px to fit 1640 px (then wraps); the story steps 92 → 80 → 72 → 64 px until the cards end clear of the logo. Gold is reserved for special slides; it isn't a brand colour. Names are public in Phase 1 (see [Content rules](#content-rules-read-before-committing)). See `docs/design/spotlight/README.md`. |
| `milestone` | `number` ✅, `label` ✅, `note` | A number like `"100,000"` counts up (a `$`, `%` or `+` before or after it stays in place); anything else shows as typed. |
| `value` | `name` ✅, `examples`, `index` | Split panel: the value on navy at the left, its examples listed under "What it looks like here" on the right. The name sizes itself so its longest word fits the panel (up to 180 px, down to 96 px; words never break mid-word), so "We Are Always Improving" comes out at about 150 px. `examples` is a list of 4–5 short strings (up to 5 are shown); each may run to two lines, and if the list would come within 40 px of the logo the text steps down (50 → 44 → 40 px) to fit. Both are measured once as the slide is built (see `docs/design/value/README.md`). With no `examples` the right side stays empty; note the key is `examples`, plural. `index` is the small "1 of 5" label. The old `meaning` and `example` fields are no longer shown. |
| `event` | `name` ✅, `date`, `time`, `location`, `note`, `decor`, `art`, `style` | `date` is `YYYY-MM-DD`. The countdown calculates itself, shows **Today** on the day, and the slide **hides itself the day after**. With no date it shows "Save the date". `decor` adds holiday decorations ([below](#event-decorations)). `art` (e.g. `"slides/pj/ugly-sweater.svg"`) puts an image to the right of the title, 340 px wide with a soft shadow, rising in with the title; it is preloaded, and if it fails to load the slide shows without it (console warning). Standard style only. See `docs/design/event-art/README.md`. `"style": "games"` is a ceremonial look for formal events (the Ramstar Olympics): everything on the left is centred, `tag` is a gold kicker (default `"Save the date"`), `\n` breaks the `name` and its `*accent*` is gold, the date line includes the year, a faint gold star sits behind the text, and the countdown is gold inside a laurel wreath on a dark panel (the leaves grow in from the bottom). `time`, `location` and `note` are optional and centred under the date. Without `style` (or with any other value) the slide is the standard one. See `docs/design/event-games/README.md`. |
| `safety` | `since` or `days`, `tip`, `label` | Set `since` to the date of the last lost-time incident and the count keeps itself up to date. `days` is a fixed number instead. |
| `holidays` | `holidays` ✅ (list of `date` ✅ + `name` ✅, optional `observed`, `note`), `shutdowns` (list of `name`, `from` ✅, `to` ✅, `note`) | Upcoming Holidays: a countdown to the next holiday, the next shutdown, and cards for the two holidays after it. Type the dates in once a year from HR's schedule (they aren't calculated, because Ramstar's list differs from Ontario's); all dates are `YYYY-MM-DD`. A weekend holiday goes on its real `date` with the day off as `observed`: the countdown counts to the real date, the card reads "Sat · observed Mon Dec 28", and the holiday stays up until the observed day has passed. On the day the countdown reads **Today**; the next day it moves on to the next holiday. The badge says "Paid holiday" unless the holiday has its own `note` (e.g. `"Vacation day"` for Family Day). A shutdown shows once it starts within 120 days, reads "Until Fri, Jan 1" while it's on, and disappears after `to`. When the list runs out, the slide **hides itself**, so add next year's dates before the last holiday passes. Fit: the hero name shrinks to fit its column (150 px down to 96 px; words never break mid-word) and card names never wrap (40 → 34 → 30 px, then cut short with "…"). See `docs/design/holidays/README.md`. |
| `logo` | `intro`, `lead`, `accent` | A brand break: "It's a great day at…" arrives one word at a time and the logo completes the sentence. `lead` is the sentence (default `"It's a great day at"`) and `accent` the word in it that's highlighted (default `"great"`; matched ignoring case and punctuation, `""` for none). The timings are designed for five words; a longer or shorter lead moves the logo later or earlier by whole word steps. `intro` is one of `answer`, `sweep`, `drumroll`, `curtain` (below), **or a list of them**, in which case the slide uses the next intro each time it comes round. Give it `"duration": 10`. The progress bar is hidden, and the slide leaves with a plain fade. See `docs/design/logo-great-day/README.md`. The old `slogan` and `logo` fields are no longer used. |
| `photo-game` | `photo` ✅, `title`, `rules`, `closes`, `reveal`, `answer`, `winner` | Guess the baby: a tilted photo frame ("Who is it?") on navy, with two states. **Game** (`"reveal": false`): a "Game time" tag, the `title` with its **last word in orange on its own line** ("GUESS THE / **BABY**"), 1–5 numbered `rules` (extras are dropped with a console warning) and the optional `closes` line by the logo. **Reveal** (`"reveal": true`): the same frame, "The baby was…", the `answer` in big letters and "Winner: …" if `winner` is set. If `reveal` is true but `answer` is empty, the game is shown instead. `photo` is a JPEG from `scripts/resize_photo.py` (below); if it's missing or won't load, the slide is skipped. Fit: rules stay on one line, shrinking together 42 → 34 px, then cut short with "…"; the answer stays on one line, 170 px down to 100 px, then "…". The beat bumps each rule in turn (on the reveal, the answer once). See `docs/design/baby-game/README.md`. |
| `shoutout` | `team` ✅, `achievement` ✅, `theme`, `tag`, `cheer`, `streak` (`done`, `unit`, `next`), `message`, `until` | Team shout-out: a "Team shout-out" tag, the headline "`team` —" / "WAY TO GO!" (`cheer`), the `achievement`, an optional streak row, the `message` and the logo. `theme` is `"orange"` (default) or `"navy"`. On orange nothing is orange and no white text sits on orange: the cheer is white on a navy block, the `*accent*` phrase in the achievement is bold and underlined, and the logo sits on a navy plate. On navy, the cheer and accent are orange. Wrap one phrase of `achievement` in `*asterisks*` for the accent; it never wraps. **Streak:** `done` (a whole number, 1 or more) 1–5 shows a ✓ chip per period ("Week 1", "Week 2", …) in one row; from 6 on they show in rows with the dashed chip beside them: two rows for 6–8 and 10 (3 + 3 for 6; the top row takes the extra one when odd, e.g. 4 + 3 for 7), three rows of 3 for 9, and from 11 at most 5 per row in as few rows as that takes, spread evenly (4 + 4 + 3 for 11, 5 + 5 + 5 for 15, 4 × 4 for 16). Every period always gets its own chip; past about 15 the message may be left out to make room. `unit` defaults to `"Week"`. If `next` is set, a dashed "Week 3 · keep it going" chip follows. Each week, just set `done` to the new number. Without `streak` there is no chip row. `until` (`YYYY-MM-DD`) hides the slide after that day; set it, because shout-outs go stale. Fit: the two headline lines shrink together (150 px down to 110 px) to stay on one line each; the achievement steps 54 → 50 → 46 px to stay within 2 lines; the ✓ chips (not the dashed one) step 50 → 34 px (4 px steps) until the streak row fits 1680 px; the message steps 40 → 36 → 34 px to stay within 3 lines; if the chips are in several rows, the gaps tighten and the ✓ chips (to 34 px), then the headline (to 110 px), then the message (to 34 px) keep stepping down to make room, and only then is the message left out (with a console warning) if it still doesn't fit. The beat bumps each chip in turn, the dashed one last. See `docs/design/shoutout/README.md`. |
| `streak-milestone` | `count` ✅, `tag`, `headline`, `sub`, `unit`, `label` | A big streak milestone on navy, one of the few slide types that use gold. Left: the orange `tag`, the `headline` (`\n` breaks the line, the `*accent*` is gold), the `sub` line and a ✓ chip per period ("Week 1", "Week 2", …; `unit` defaults to `"Week"`), five per row. Right: `count` as a big gold number over `label` (default `"Weeks in a row"`). `count` is 1–15 (up to three rows); above 15 the number still shows it but only 15 chips are drawn, with a console warning. Motion: once the chips have risen in, they turn gold one at a time, left to right, behind a white cut line (0.35 s apart), then the number rises in and the label fades in, so the whole sequence lengthens with `count`. Use `start`/`end` to keep it to the milestone week, and disable the regular shout-out meanwhile so the streak isn't shown twice. See `docs/design/streak-milestone/README.md`. |
| `photo-feature` | `photo` ✅, `headline` ✅, `photoPosition`, `label`, `logo`, `body`, `partners`, `qr` (`src` ✅, `caption`), `until` | A big photo with a thank-you or story: the photo fills the left 1180×1080 (cropped with `object-fit: cover`; `photoPosition` is a CSS `object-position` such as `"30% 50%"` that picks the focus point, default `"50% 50%"`), and a white panel on the right holds a top row of logos (the optional event `logo`, at most 215×165, with up to 2 `partners` logos beside it, each at most 250×110), the `headline`, the `body`, and at the bottom the optional `qr` code on the left and the Ramstar logo on the right. `qr` is `{ "src": ..., "caption": ... }`: `src` is an SVG or PNG QR code that already includes its white quiet zone, shown at 290×290 (don't make it smaller, phones need to read it from a metre or two away); `caption` is an optional one-line label under it, e.g. `"Scan to vote"`. The code rises in with the footer and then stays completely still, so phones can focus on it. `label` is a navy tag on the photo, bottom left, one line, ending in "…" if it's too long. In `headline`, `\n` starts a new line and the `*accent*` is navy text on an orange block. If the photo fails to load, the slide is skipped; a logo or QR code that fails is just left out (with a console warning). `until` (`YYYY-MM-DD`) hides the slide after that day. Fit: the headline shrinks from 104 px down to 60 px (4 px steps) until every line fits, then the accent may wrap; the body steps 36 → 32 → 30 px until the footer fits; if it still doesn't, the whole top row of logos is left out (with a console warning). The photo fades in first and then pushes in slowly (5%) for the whole slide; there's no star. **Privacy:** check that the people named or shown are OK with it, and look over every photo for paperwork, screens or whiteboards before committing (blur them out). See `docs/design/photo-feature/README.md` and `QR.md` there. |
| `results` | `number` ✅, `categories` ✅ (1–4, each `name` ✅ + `winner` ✅, optional `winnerNote`, `runnerUp`), `tag`, `photo`, `photoCaption`, `caption`, `note`, `partners`, `until` | The outcome of a fundraiser or contest, on navy: the `photo` in a tilted white frame top left with `photoCaption` (one line, ending in "…" if too long) in its bottom strip; beside it the tag (default `"Results"`), the big orange `number` (e.g. `"$15,072"`, `"98%"`, `"1,200+"`), the `caption` and the `note`; below, one row of equal category cards, each with the category `name`, a ★ and the `winner`, the optional orange `winnerNote` and the optional `runnerUp`; partner logos (0–2) on white cards bottom left and the Ramstar logo bottom right. With no photo, the headline block starts at the left margin. A photo or logo that fails to load is left out (with a console warning); the slide is only skipped if `number` or every category is missing. More than 4 categories or 2 partners: the extras are ignored, with a warning. The number counts up, keeping any `$`, `%` or `+` in place. `until` (`YYYY-MM-DD`) hides the slide after that day. 15 s `duration` is suggested: there's a lot to read. Fit: the number shrinks from 210 px down to 140 px (10 px steps) to stay on one line; winner/runner-up text steps 38/28 → 34/26 → 30/24 px until the cards end above the footer; if they still don't, every runner-up is cut to 2 lines (with a console warning). The beat bumps each card in turn. See `docs/design/results/README.md`. |
| `accountability` | `view` (`"overview"`, the default, or `"department"`), `department` (✅ for the department view), `url` | The accountability chart on navy, read from [`data/accountability.json`](#accountability-chart-dataaccountabilityjson) (not from `slides.json`). **Overview**: the tag and "As of …" top left, the Visionary and Integrator as orange cards top centre, then one column per department (header card with the leader, then every seat in reporting order; seats with `under` are indented with a rule). Groups of more than 2 people show as a count ("8 people"). **Department**: the tag "Accountability Chart · n of 5" (Leadership is 1, then the departments in file order), the department name, "Led by …" and an "Accountable for" line with the leader's duties (none on Leadership), then a card per seat: seat name, "Reports to …" when it has `under`, the people, and the duties as bullets. 3 columns for up to 6 seats, 4 for 7 or more; Leadership is 2 big cards. An empty `people` list shows **Open seat** in orange. `department` is a `departments[].name` or `"Leadership"`; a missing data file or unknown department skips the slide (with a console warning). Fit: overview seat/people text steps 27/23 → 25/21 → 23/20 px until every column ends above y 1040 and clear of the logo; department card text steps 32/24/22 → 30/22/20 → 28/21/19 px, then the duties run inline ("a · b · c") at 30/22/21 and 28/21/19 px; if it still doesn't fit, a console warning. The beat bumps each card (or overview column) in turn. See `docs/design/accountability/README.md`. |

All types also accept `tag` (the orange label, e.g. `"Milestone"`) and the usual `duration`, `start`, `end`, `enabled`. Birthdays and anniversaries also accept `headline`; wrap a word in `*asterisks*` to colour it. Note that `title` is only your own label for the entry and is never shown on screen, **except on `photo-game`**, where it is the headline.

**Birthday and anniversary decorations** (`"decor"`, default `"balloons"` on birthdays, `"confetti"` on anniversaries):

| `decor` | What it looks like |
|---|---|
| `balloons` | Faded blue and white balloons rise slowly behind the names, each swaying on its own timing. (Kept to blues and white on purpose: see-through orange over navy mixes to a muddy brown.) |
| `confetti` | About 30 pieces of orange, white and light-blue confetti tumble slowly down. |
| `cake` | A line-drawn cake on the right with flickering candles, a soft glow and twinkling sparkles. |
| `none` | No decoration. |

```json
{ "type": "birthdays", "month": "October", "decor": "cake", "people": [ ... ] }
```

<a id="event-decorations"></a>**Event decorations** (`"decor"` on an `event` slide, optional; one name or a list, e.g. `["snow", "ornaments"]`):

| `decor` | What it looks like |
|---|---|
| `snow` | About 46 flakes (line snowflakes and soft dots) drift down across the whole slide, behind the words in both panels. |
| `ornaments` | Four navy and white baubles hang from the top of the orange panel and swing gently, clear of the countdown. |
| `lights` | A string of orange, white, blue and yellow bulbs in three swags across the top, twinkling. |
| `none` | No decoration (the same as leaving `decor` out). |

```json
{ "type": "event", "name": "Christmas Party", "date": "2026-12-11", "decor": ["snow", "ornaments"] }
```

An unknown name is ignored (with a console warning); the rest still show. Nothing else about the event slide changes. With reduced motion, the decorations are a still picture.

**Making the monthly people entries.** `scripts/people_month.py` reads HR's Active Employees spreadsheet and prints that month's `birthdays` and `anniversaries` entries to paste over last month's (it needs `python3 -m pip install openpyxl`):

```bash
python3 scripts/people_month.py ~/path/to/Active_Employees.xlsx 2026-10
```

It prints only what the slides show (day, display name, years of service), never birth years, and warns on stderr about unreadable or missing dates and months with more than 8 people. Keep the spreadsheet **outside** the repo (`*.xlsx` is gitignored as a backstop). Awkward names in the file are fixed in its `NAME_OVERRIDES` table.

**Logo slide intros:**

| `intro` | How it arrives |
|---|---|
| `answer` | Navy. The words rise in, centred; the line lifts up and the logo pops in below it (reverse logo, no box), then a short orange rule grows under it. |
| `sweep` | Warm white. The words build top-left, the accent as navy on an orange block; the logo sweeps in from the left almost full width, then an orange rule grows. |
| `drumroll` | Navy. Each word flashes huge centre stage while the sentence builds small at the top; the logo slams in with an orange ring bursting behind it. |
| `curtain` | Navy, then white. The words rise in big; a white panel sweeps up from the bottom as the line lifts out of its way, and the logo rises in on the white. |

Every intro starts with a 1.2-second pause on the empty background, has everything in place by about 6.5 seconds, and then holds. With "reduce motion" turned on, the slide shows its final frame (sentence and logo) straight away.

Use **one** logo entry with a list, rather than several logo entries, so the brand break takes one slot per loop and varies each time:

```json
{ "type": "logo", "intro": ["answer", "sweep", "drumroll", "curtain"], "duration": 10 }
```

Each TV keeps its own place in the list, and starts again from the first intro after its 6-hourly reload.

**Guess the baby (`photo-game`), step by step.**

1. Get the person's OK to use their baby photo (the site is public, see Privacy below).
2. Shrink the photo and strip its metadata with `scripts/resize_photo.py` (needs `python3 -m pip install Pillow` once; iPhone `.HEIC` photos also need `pillow-heif`):
   ```bash
   python3 scripts/resize_photo.py ~/Documents/ramstar-private/baby/original.jpg slides/baby/2026-10.jpg
   ```
   It resizes to 1200 px on the long side as a progressive JPEG (quality 82), applies the phone's rotation and **drops all metadata, including GPS**. It warns if the file is over 400 KB or landscape (the frame is portrait, so the sides get cropped; crop it yourself first if the face is off-centre). Keep the **original outside the repo**.
3. **Name the file by date (`2026-10.jpg`), never by the person**, or the filename gives the answer away.
4. Point the `photo-game` entry at it with `"reveal": false` and `"answer": ""`. (The sample entry in `slides.json` already points at `slides/baby/2026-10.jpg`: until that file exists, the slide is simply skipped.)
5. On reveal day, set `"reveal": true` **and** fill in `answer` (and `winner`) in the **same commit**.

**Privacy (Phase 1 is public).** Anyone can read `slides.json` and browse `slides/baby/`:
- Get each person's OK before using their photo.
- Keep `answer` **empty** until reveal day. An answer typed in early is readable by anyone, and stays in git history.
- Git history keeps old photos after you delete them. Only commit photos the person is happy to have public.

**Give these slides at least 8–10 seconds.** The entrance takes about 2 seconds, and people need time to read after it.

To change a layout, edit `templates.css` (sizes, colours) or the matching function in `templates.js` (what appears). New types follow the same pattern: add a `types.<name> = { render(slide) { ... } }` entry.

### Ambient motion

A slide that sits perfectly still for 10 seconds looks frozen. The player adds slow, background-level motion so the screens always look live, without pulling eyes off the words. Everything here runs automatically on typed slides (templates and weather); image slides get the progress bar only.

**What happens on every slide**

| Effect | What it does | Switch |
|---|---|---|
| **Star** | The star watermark is the **last thing to fade in**, once the text has landed (about 2 s in), then slowly turns ~7° and drifts. It fades out with the text when the slide leaves. It sits in a different place on each template, so it fades rather than jumps. | `star` (turns off the drift; the fade in and out always happens) |
| **Progress bar** | A thin line (4 px on a 1080p TV) along the bottom. It **alternates**: fills left to right on one slide, drains left to right on the next, so it never snaps back to empty. It's orange, or navy on the orange Safety slide. It fades out on logo slides (and any slide with `"progress": false`) but keeps running underneath, so the alternation stays in step. | `progress` |
| **Mid-slide moment** | Just before halfway through, one attention-catching moment so the slide doesn't go stale. Either a sheen or a beat (below). | `sheen`, `beat` |
| **Living weather icons** | The sun's rays turn, clouds drift, rain and snow fall, lightning flickers. The forecast cards are offset so they don't move in lockstep. | `weatherIcons` |

**The mid-slide moment, per slide type**

| Slide | Default | What happens |
|---|---|---|
| Birthdays | beat | Each person bumps up in turn: the line above them flashes white and their name flashes orange |
| Anniversaries | beat | Same as birthdays |
| Spotlight | none | The change to scene 2 at halfway is the moment |
| Company value | beat | Each example bumps up in turn |
| Milestone | beat | The big number pulses once |
| Event | beat | Two navy rings ripple out from the countdown number |
| Safety | beat | The tip-of-the-week box nudges right and its label flashes white |
| Weather | beat | The four stats light up one after another |
| Holidays | beat | The countdown number pulses once (like the milestone), then the two cards bump up in turn |
| Shout-out | beat | Each streak chip bumps up in turn, the dashed "next" chip last |
| Photo feature | sheen | A glint of light sweeps across the accent on the orange block |
| Results | beat | Each category card bumps up in turn |
| Accountability chart | beat | Each seat card (department view) or department column (overview) bumps up in turn |
| Logo | none | The intro itself is the moment |
| Streak milestone | none | The chips turning gold and the number rising in are the moment (it has no hero text, so `"sheen"` does nothing here) |

Override it for one slide with `"moment"`:

```json
{ "type": "milestone", "number": "250,000", "label": "Cuts completed", "moment": "sheen" }
```

`"sheen"` works on every type; `"beat"` only does something on birthdays, anniversaries, value, milestone, event, safety, weather, holidays, shoutout, results and accountability; `"none"` turns the moment off for that slide.

**Turning effects off everywhere** (at the top of `slides.json`; leave out any you want to keep on):

```json
"ambient": { "star": true, "progress": true, "sheen": true, "beat": true, "weatherIcons": true }
```

All ambient motion also switches off automatically on a device set to "reduce motion".

**Performance (built for the Fire Stick):** every effect animates only *movement and fading* (`transform` and `opacity`), which the graphics chip does on its own at no cost to the processor. Nothing animates colours, backgrounds, text or shapes inside an SVG, because those make the browser repaint on the processor every frame, which is what stutters on a Fire Stick. How the trickier effects stay GPU-only:
- **Sheen:** a copy of the text in the highlight colour sits in a narrow, soft-edged window that slides across while the copy slides back the other way, so it stays exactly over the real text.
- **Colour flashes** (safety label, weather stats, birthday and anniversary names): a second copy in the new colour fades in and out on top.
- **Weather icons:** each moving part (rays, cloud, raindrops) is its own layer and moves as a whole.
- **Balloons and confetti (birthdays, anniversaries):** each piece is two small layers, one travelling in a straight line and one swaying or tumbling, and they only run while the slide is on screen. Measured with the processor slowed 4×: a few extra paints when the slide appears (about 10 ms in total), nothing per frame.
- **Count-up numbers:** tick about 12 times a second, like a mechanical counter, instead of every frame.
- **Layer hints** (`will-change`) prepare the next slide's moving parts while the previous one is still leaving.

Measured on a 44-second, six-slide run with the processor slowed 4×: repaints went from 1,321 to 194 (−85%) and layout passes from 677 to 54 (−92%), with zero per-frame work between moments. **If you add an effect, keep to transform and opacity.**

**Tuning:** the timings live in `ambient.css` and are commented. The most useful knobs: the star's fade-in (`star-in 1400ms`), how far it turns (`rotate(7deg)` in `amb-drift`), when the moment fires (`0.42` for the sheen, `0.45` for beats, as fractions of the slide's duration), and the bar's thickness (`* 4` in `.progress`).

### Live weather slide

A slide with `"type": "weather"` needs no image. Each TV builds it from live Environment Canada data:

```json
{ "type": "weather", "station": "on-94", "label": "Oldcastle, ON", "duration": 12 }
```

| Key | Meaning |
|---|---|
| `type` | `"weather"` |
| `station` | ECCC city page ID. `on-94` is Windsor (observations from Windsor Airport), the closest to Oldcastle. |
| `label` | The place name shown next to the date. |
| `duration` | Seconds on screen. 12 is a good length for this slide; it has more to read. |
| `units` | Optional. `"F"` shows temperatures in °F and wind in mph; `"C"` (the default; also used if it's missing or anything else) shows °C and km/h. The slide shows only `°`, never the letter, so the unit is set by this field alone. |

What it shows: the date; the current temperature, conditions and icon; "feels like" (wind chill below 10 °C, humidex above 20 °C, only when it differs); today's high and low, or tonight's low after the daytime forecast ends; wind (with gusts when they're notable), humidity, UV index and the next sunrise or sunset; a 5-day strip with a chance-of-precipitation % when ECCC gives one; and an **orange alert banner** whenever ECCC has a warning, watch or statement in effect.

How it behaves:
- **Source:** MSC GeoMet (`api.weather.gc.ca`), Environment and Climate Change Canada's open-data API. It's free, needs no account or key, and allows commercial use with attribution, which the slide shows in its footer. Don't remove that footer line.
- **Refresh:** each TV fetches at most every 15 minutes and reuses the data in between. Five TVs make about 500 requests a day, far below any fair-use concern.
- **Outages:** if a fetch fails, the TV keeps showing the last good data for up to 6 hours; after that the weather slide is skipped until the feed returns. The rest of the playlist carries on either way.
- **Units:** ECCC always sends °C and km/h, and each TV caches that. `"units": "F"` converts when the slide is drawn (°F = °C × 9/5 + 32, mph = km/h × 0.621371), rounding only at the end, so switching back to `"C"` takes effect on the next pass. Gusts are shown when they're at least 10 above the wind speed in the units on screen. The "feels like" thresholds stay 10 °C / 20 °C (50 °F / 68 °F).
- **Why not Open-Meteo?** Its free tier is for non-commercial use only, and a company's office signage is at best a grey area under its terms.

To change the design, edit `weather.css` (layout and sizes) or the `render` function in `weather.js` (what appears). Test changes locally with the saved sample response in `tests/fixture-on-94.json` before pushing.

### NFL slides

Four slide types, built live from `nfl.json`. No images and nothing to update by hand:

```json
{ "type": "nfl-scoreboard", "duration": 16 },
{ "type": "nfl-standings",  "duration": 20 },
{ "type": "nfl-bracket",    "duration": 16 },
{ "type": "nfl-next",       "duration": 16 }
```

| Type | Shows |
|---|---|
| `nfl-scoreboard` | Every game of the current week, 8 per screen: final scores, live score with quarter and clock, or kick-off day and time (Eastern). Teams on bye are listed on the last screen. |
| `nfl-standings` | One screen per conference (AFC, then NFC). Left: "In the playoffs today", seeds 1–7 (`Bye` = first-round bye for the 1 seed, division name for division leaders, `WC` = wild card). Right: "In the hunt", seeds 8–16 with games behind the 7th seed (`—` when level). Clinched spots get an orange ✓; eliminated teams are dimmed. Seeds are ESPN's official playoff seeds; nothing is calculated here. |
| `nfl-next` | The week after the scoreboard's week: each matchup with day and time, 8 per screen, byes on the last screen. |
| `nfl-bracket` | Playoffs only: the whole bracket on one screen. AFC Wild Card, Divisional and Championship columns on the left, the Super Bowl in the centre, the NFC mirrored on the right. Each matchup shows both teams' seeds, logos, abbreviations and scores, plus Final, the kick-off day and time, or a Live pill with the quarter and clock. Losers are dimmed, and the 1 seeds sit at the top of the Wild Card column with "First-round bye". The current round's heading is orange. Matchups ESPN hasn't scheduled yet show as TBD: later rounds are never predicted, because the NFL reseeds after each round. Once the Super Bowl is final, the champion appears under it. Seeds are ESPN's final regular-season seeds. |

| Key | Meaning |
|---|---|
| `duration` | Seconds on screen, shared by all its screens. A slide with two screens flips halfway through, so 16 gives 8 seconds per screen. |
| `logos` | `false` shows a circle in the team colour with its abbreviation instead of the team logo. |
| `conference` | Standings only: `"AFC"` or `"NFC"` to show just that conference. |
| `url` | A different data file, e.g. `"tests/fixture-nfl.json"` for testing. |

**Which week:** the scoreboard shows a week from its Thursday game through the following Wednesday, so on Monday morning it still shows the week just played, including Monday night's game. It moves on early Thursday morning (about 3 AM Eastern). "Up next" is always the week after.

**When they hide:** all four hide themselves from after the Super Bowl until Week 1 (the off-season). Standings show only in the regular season and the bracket only in the playoffs (from Wild Card week until the Wednesday after the Super Bowl), so list both and exactly one of them appears. If ESPN's playoff data looks wrong, the bracket is skipped while the other NFL slides carry on. A slide with nothing to show (e.g. "Up next" in Week 18, before the wild-card matchups are set) is skipped, as is any NFL slide whose data is more than 36 hours old.

**Where the data comes from:** `scripts/build-nfl.mjs` reads ESPN's public NFL scoreboard, standings and teams endpoints and boils them down to a ~20 KB `nfl.json`. The [Deploy site](#publishing-to-github-pages) workflow runs it every 15 minutes and publishes the result with the site. `nfl.json` is never committed (it's in `.gitignore`), so nothing touches `main`. Team logos are loaded straight from ESPN's image server by each TV and are never stored in this repo; if a logo can't load, that team gets the coloured circle.

- ESPN's endpoints are free but **unofficial and undocumented**: they can change without notice. The script checks the shape of what it gets (e.g. that every team has a playoff seed) and, if anything looks wrong, the last good `nfl.json` stays published.
- GitHub runs scheduled jobs on a best-effort basis, often 5–30 minutes late, so live scores can trail the real game by roughly 15–45 minutes. Finals appear within the hour.
- To test locally, add `"url": "tests/fixture-nfl.json"` to the slides (a saved Week 4 file; its Monday night game was edited to look live), or `"url": "tests/fixture-nfl-playoffs.json"` to the bracket (last season's real playoffs as of Divisional Sunday, with one game edited to look live and the later rounds still TBD). `--season=2025` rebuilds a past season, e.g. `node scripts/build-nfl.mjs out.json --season=2025 --now=2026-02-10T12:00:00Z` for the bracket after a Super Bowl. To build real data on your Mac: `node scripts/build-nfl.mjs nfl.json` (Node 20+); add `--now=2026-10-08T12:00:00Z` to see what a given moment would show.

### Accountability chart: `data/accountability.json`

The six `accountability` slides (an overview and one per department) all read one file, `data/accountability.json`, transcribed from the Visio accountability chart. It isn't part of `slides.json`, so the playlist only says which view to show:

```json
{ "title": "Accountability chart - overview", "type": "accountability", "view": "overview", "duration": 15 },
{ "title": "Accountability chart - Leadership", "type": "accountability", "view": "department", "department": "Leadership", "duration": 12 },
{ "title": "Accountability chart - Manufacturing", "type": "accountability", "view": "department", "department": "Manufacturing", "duration": 18 }
```

```json
{
  "asOf": "2026-09-30",
  "leadership": [ { "seat": "Visionary", "people": ["…"], "duties": ["Big ideas", "…"] } ],
  "departments": [
    { "name": "Manufacturing", "people": ["…"], "duties": ["Profitability & throughput", "…"],
      "seats": [
        { "seat": "Program Mgmt", "people": ["…"], "duties": ["…"] },
        { "seat": "Design", "under": "Program Mgmt", "people": ["…"], "duties": ["…"] },
        { "seat": "Maintenance", "under": "Manufacturing Manager", "people": [], "duties": ["…"] }
      ] }
  ]
}
```

| Field | Meaning |
|---|---|
| `asOf` | `YYYY-MM-DD`, shown on the overview as "As of September 30, 2026". |
| `leadership` | The leadership seats (Visionary, Integrator), shown as the orange cards on the overview and as the "Leadership" department slide. |
| `departments` | One entry per department, in the order they appear (overview columns left to right, and "n of 5" on the department slides). `name` is what a slide's `department` matches; `people` is the department leader; `duties` is the "Accountable for" line. |
| `seat` | The seat's name. |
| `people` | List of names. **An empty list (`[]`) shows "Open seat".** |
| `duties` | The seat's responsibilities, one short phrase each. |
| `under` | Optional: the `seat` this seat reports to, **in the same department**. It indents the seat on the overview and adds "Reports to …" on its card. |

**How to update the chart** (someone changes role, a seat opens or is filled):

1. Edit `data/accountability.json`: change `people`, `duties`, `under` or add/remove seats. Renaming a department? Update the `department` of its slide in `slides.json` too.
2. **Update `asOf`** to the date of the chart you copied from.
3. Check it: `python3 -m json.tool data/accountability.json` (invalid JSON skips all six slides).
4. Test locally (optional), then push. The TVs pick it up on their next playlist refresh (within 5 minutes).

If a department gets too full for one screen, the text shrinks and then the duties run inline; if even that doesn't fit, the browser console shows "accountability: department too full for one screen". Shorten some duties.

> **Names on a public site.** This file publishes who holds which role. Leadership approved publishing it in Phase 1, as an exception to the [content rules](#content-rules-read-before-committing). Don't add anything beyond names, seats and duties.

### JSON gotchas

JSON is strict. These all break the file, and a broken file means the TVs keep showing the last good playlist until it's fixed:

- A trailing comma after the last item in a list or object.
- Single quotes instead of double quotes.
- Comments (`//`); JSON does not allow them.

Paste the file into a JSON validator, or run `python3 -m json.tool slides.json` in Terminal, before pushing.

---

## Welcome mode: `welcome.json`

For visits: while welcome mode is on, **every TV shows only a welcome screen** (navy, "WELCOME", the guest's name, the Ramstar logo, with two slowly turning, gently pulsing stars) instead of the playlist. When it turns off, the TVs fade back to the playlist, starting from the first slide.

It is switched by its own file, `welcome.json`, not by `slides.json`:

```json
{
  "on": true,
  "guest": "Acme Fabrication",
  "people": "Jane Doe & Sam Patel",
  "from": "2026-10-09T09:00",
  "until": "2026-10-09T15:00"
}
```

| Field | Meaning |
|---|---|
| `on` | `true` turns welcome mode on. Anything else (`false`, missing) means off. |
| `guest` | The big headline, e.g. the visiting company. Empty or missing shows **"Our Guests"**. Always one line: a long name is shrunk to fit (down to about half size). |
| `people` | Optional line under the headline, e.g. the visitors' names. Empty or missing leaves the line out. |
| `from`, `until` | Optional schedule, in the **TV's local time**, written `YYYY-MM-DDTHH:MM` (24-hour). Welcome mode is only on from `from` until `until`. Leave either empty (`""`) for no limit on that side. |

**Several visits:** to schedule more than one visit in advance, put them in a `visits` list instead. Each entry has its own `guest`, `people`, `from` and `until` (same meanings as above); `on` stays at the top and switches them all. The TVs show whichever visit's schedule includes the current time (the first one listed, if two overlap), and the playlist in between. The player ignores the top-level `guest`/`people`/`from`/`until` when `visits` is present, but **also copy the first visit into them**. A TV still running player code from before `visits` existed (for about 10 minutes after a code deploy) reads only those fields, so this stops it showing the welcome screen at the wrong time.

```json
{
  "on": true,
  "guest": "Acme Fabrication",
  "people": "",
  "from": "2026-10-09T10:20",
  "until": "2026-10-09T10:45",
  "visits": [
    { "guest": "Acme Fabrication", "people": "", "from": "2026-10-09T10:20", "until": "2026-10-09T10:45" },
    { "guest": "Example Supply", "people": "Sam", "from": "2026-10-10T08:50", "until": "2026-10-10T09:15" }
  ]
}
```

Welcome mode is active when `on` is `true` **and** the time is inside the schedule (if one is given). A schedule that has already passed does nothing, so a forgotten `"on": true` from last week won't come back.

**To turn it on**

1. Edit `welcome.json`: set `"on": true` and fill in `guest` (and `people` if wanted). To prepare a visit in advance, also set `from` and `until`. The TVs switch on and off by themselves at those times.
2. Check it: `python3 -m json.tool welcome.json > /dev/null && echo "JSON OK"`.
3. Commit, push / merge to `main`. The TVs switch within about 1–2 minutes of the deploy finishing (each TV re-reads `welcome.json` every 30 seconds, separately from the 5-minute playlist refresh).

**To turn it off:** set `"on": false` and clear the guest details (see Privacy below), then commit and push. The TVs fade back to the first playlist slide within a minute or two. If the visit had an `until`, it turns itself off at that time anyway, but still clear the file afterwards.

The file left in the repo between visits is:

```json
{ "on": false, "guest": "", "people": "", "from": "", "until": "" }
```

**If the file is missing, broken or can't be downloaded,** the TVs keep doing what they were doing: they never drop out of a visit, or into one, because of a typo or a network blip. A broken `from`/`until` (e.g. `"9am"`) counts as a broken file. Fix the file and the TVs follow it on the next check. (The schedule keeps being checked against the last good file, so a visit still ends at its `until` even if the network is down.)

**Privacy:** Phase 1 is public (see [Content rules](#content-rules-read-before-committing)). `welcome.json` and its git history show who visited and when. Until hosting is private, prefer a generic welcome (`"guest": ""`, which shows "Our Guests") and leave `people` empty, or at least clear the details right after each visit.

**To try it locally:** run the [local server](#testing-locally-before-pushing), edit `welcome.json`, and wait up to 30 seconds (or reload). The approved design reference is in `docs/design/welcome/`.

---

## Publishing to GitHub Pages

One-time setup:

1. Create a **public** repository on GitHub named `ramstar-signage`.
2. Push this folder to it:
   ```bash
   cd ramstar-signage
   git init
   git add .
   git commit -m "Initial signage player"
   git branch -M main
   git remote add origin https://github.com/<your-account>/ramstar-signage.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site is deployed by the **Deploy site** workflow (`.github/workflows/pages.yml`) on every push to `main`, and every 15 minutes to refresh the NFL data (see [NFL slides](#nfl-slides)). The workflow never commits anything, so it works with `main` protected. To deploy by hand: **Actions → Deploy site → Run workflow**.
4. After a minute or two the site is live at `https://<your-account>.github.io/ramstar-signage/`. Open it on your Mac; you should see the test slide.

Routine update:

```bash
# 1. Copy the new PNG into slides/
# 2. Add it to slides.json
python3 -m json.tool slides.json > /dev/null && echo "JSON OK"
git add slides/ slides.json
git commit -m "Add October safety slide"
git push
```

The Deploy site workflow redeploys in about a minute. The TVs pick up the change on their next refresh (within `refreshMinutes`, plus up to about 10 minutes of GitHub's own caching). A change to the **code** (`index.html`, `.js`, `.css`) makes each TV reload itself about 10 minutes after it notices the new `version.json`, so allow about 15–20 minutes. Nobody needs to restart the TVs.

### Testing locally before pushing

`index.html` loads `slides.json` with `fetch`, which does not work from a double-clicked file. Run a local web server instead:

```bash
cd ramstar-signage
python3 -m http.server 8000
# then open http://localhost:8000 in a browser
```

---

## Hardware

| Screen | Player | Notes |
|---|---|---|
| Roku smart TV (×1) | Built-in Roku, or a Fire TV Stick for consistency | Roku has no general-purpose browser. Adding a Fire Stick here keeps all five screens on one platform. |
| Non-smart TVs (×4) | Amazon Fire TV Stick HD | One per TV, on HDMI. |

Per Fire Stick you also need a **USB wall power adapter**. The Stick HD can draw power from the TV's USB port, but on older TVs that port may be too weak, or may switch off when the TV sleeps, which reboots the stick.

A Raspberry Pi is the upgrade path if we later need live data the Fire Sticks can't handle. See [Roadmap](#roadmap).

---

## Setting up a Fire TV Stick

1. Plug the stick into the TV's HDMI port and into the **wall adapter**. Connect it to the office Wi-Fi.
2. **Stop the screen from going dark or showing screensavers:** in Settings, set the screensaver start time to **Never**, and turn off any sleep or idle timer. Menu names vary between Fire OS versions; look under *Display & Sounds / Display & Audio → Screensaver*.
3. **Install a kiosk browser.** Amazon's Silk browser can open the page, but it shows browser controls, doesn't start on boot, and gets covered by the screensaver. A kiosk browser such as **Fully Kiosk Browser** is designed for this:
   - Start URL: `https://<your-account>.github.io/ramstar-signage/`
   - Launch on boot: **on**
   - Keep screen on: **on**
   - Reload on network reconnect / on error: **on**

   Check which of these the free version covers before relying on it.
4. Reboot the stick and confirm it comes back to the slideshow **with no remote input**. That is the real test.
5. Label the stick with its location (e.g. "Front Office") so you know which screen is which.

---

## Phase 2: moving to private hosting

**Goal:** show people and customer content without it being public.

**Design:** this public repo becomes a permanent **front door**. It keeps the player and public-safe slides only, and never receives sensitive content. A **new private repo** holds the full content and is served by Cloudflare Pages behind Cloudflare Access.

```
TV start URL (unchanged) ──▶ github.io/ramstar-signage  ──moveTo──▶  signage.<domain>  (Cloudflare Access)
                              public, no sensitive data              private repo, all content
```

### Prerequisites

- [ ] Confirm Ramstar has a **static public IP** (ask the ISP or check the router).
- [ ] Confirm which **domain** to use (a subdomain of an existing company domain, e.g. `signage.<domain>`).
- [ ] Free Cloudflare account. Cloudflare Zero Trust's free plan covers up to 50 users with no credit card.

### Steps

1. Create a **private** repo, `ramstar-signage-private`, with a copy of this repo's contents.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, pick the private repo, no build command, output directory `/`.
3. Attach the custom domain (e.g. `signage.<domain>`).
4. In **Zero Trust → Access → Applications**, add a self-hosted application for that domain with a policy that allows **only the office's public IP**. The TVs need no login; anyone outside the building is blocked.
5. From a phone on **mobile data** (outside the office), open the URL and confirm it is **blocked**. From the office, confirm it loads.
6. In **this public repo's** `slides.json`, set:
   ```json
   "moveTo": "https://signage.<domain>/"
   ```
   and push. Within `refreshMinutes` every TV moves to the private site. The kiosk start URLs never need to change: a rebooted TV loads the public page, which forwards it again.
7. From now on, sensitive slides go **only** into the private repo.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "No slides are scheduled right now." | Every slide is disabled or outside its date window. | Check `enabled`, `start`, `end`. Dates are `YYYY-MM-DD`. |
| "Waiting for network…" | TV has no internet, or `slides.json` is invalid. | Check Wi-Fi, then validate the JSON. |
| One slide never appears | Wrong `src` path or file name case. | Paths are case-sensitive on GitHub Pages: `Safety.png` ≠ `safety.png`. |
| Change pushed but TV still shows old content | Caching. | Wait up to ~15 minutes, or reload the kiosk browser once. |
| Works on the Mac, blank on the TV | Kiosk start URL typo. | Compare it character by character, including the trailing `/`. |
| Screen goes dark after a while | Fire TV screensaver or sleep, or the TV's own power-saving setting. | Re-check step 2 of the Fire Stick setup, and the TV's eco settings. |
| Stick reboots randomly | Underpowered from the TV's USB. | Use the wall adapter. |
| Page works locally only via `python3 -m http.server` | Expected. | `fetch` needs a web server; opening the file directly won't work. |
| NFL slides never appear | Off-season, or `nfl.json` is missing or over 36 hours old. | Check the latest **Deploy site** run under **Actions**. Locally there is no `nfl.json` unless you build one or point the slides at `tests/fixture-nfl.json`. |
| Pushed changes don't appear at all | The Deploy site workflow failed, or Pages isn't set to deploy from GitHub Actions. | Check **Actions**, and **Settings → Pages → Source: GitHub Actions**. |

---

## Roadmap

- **Phase 1:** public site, public-safe slides, all five TVs running from one URL. *(current)*
- **Phase 2:** private hosting via Cloudflare Access; add birthdays and customer spotlights.
- **Content calendar:** who supplies birthdays, milestones and events, and how often each slide type changes, so the screens don't go stale.
- **Live weather slide:** done (`"type": "weather"`).
- **NFL slides:** done (`"type": "nfl-scoreboard"`, `"nfl-standings"`, `"nfl-next"`).
- **Live P21 slide:** a daily figure from P21 (e.g. orders shipped today), written to a JSON file by a scheduled job and drawn by the player the same way the weather slide is. Requires Phase 2 first.
