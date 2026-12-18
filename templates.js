/*
 * Ramstar signage: template slide types.
 *
 * Each template from the design canvas is a slide type whose words come from
 * slides.json, so a new slide is a few lines of JSON: no design tool, no export.
 * Every part of a slide (tag, headline, details) rises in one after another,
 * the same entrance the weather slide uses.
 *
 *   { "type": "birthdays", "month": "October", "decor": "balloons", "people": [{ "day": "Sat 3", "name": "Jane Doe" }] }
 *   { "type": "anniversaries", "month": "October", "people": [{ "day": "Mon 5", "name": "Pat Example", "years": 12 }] }
 *   ("title" is only your label in slides.json; use "headline" to change a heading.)
 *   { "type": "spotlight", "name": "Pat Example", "thanks": "Thank you for living our values.",
 *     "story": "Stayed late to help *the night shift*.", "duration": 60,
 *     "values": [{ "name": "We Help", "line": "We go above and beyond for customers and colleagues." }] }
 *   (spotlight: the Core Values Spotlight, gold. "name" and 1-3 "values" (each "name" + "line") are required;
 *    each scene takes half of "duration"; the story's *accent* is gold; "kicker" defaults to
 *    "Core Values Spotlight"; "border": "static" stops the sweeping light round the frame for slow TVs.)
 *   { "type": "milestone", "number": "100,000", "label": "Cuts completed", "note": "This year. Thank you, team." }
 *   { "type": "value", "index": "1 of 5", "name": "We Partner", "label": "What it looks like here",
 *     "examples": ["...", "..."] }
 *   { "type": "event", "name": "Fall BBQ", "date": "2026-10-17", "time": "12:00 PM",
 *     "location": "Shop floor", "note": "Burgers on us.", "decor": ["snow", "ornaments"], "art": "slides/bbq/grill.svg" }
 *   (event: "art" is an optional image shown right of the title (340 px wide); it is preloaded, and if it
 *    fails to load the slide shows without it. "decor" is optional, one name or a list of "snow", "lights", "ornaments" or "none";
 *    unknown names are ignored with a console warning, and no decor leaves the slide unchanged.)
 *   { "type": "event", "style": "games", "tag": "The 2027 Games", "name": "Ramstar\n*Olympics*", "date": "2027-06-21" }
 *   (event "style": "games" is the ceremonial look: gold kicker ("tag", default "Save the date"), "\n" breaks
 *    the name and its *accent* is gold, the date includes the year, and the countdown sits in a laurel
 *    wreath on a dark panel. Any other "style" (or none) is the standard event slide.)
 *   { "type": "safety", "since": "2026-01-12", "tip": "Gloves on for every cut." }
 *   { "type": "holidays", "holidays": [{ "date": "2026-12-26", "name": "Boxing Day", "observed": "2026-12-28" }],
 *     "shutdowns": [{ "name": "Winter shutdown", "from": "2026-12-24", "to": "2027-01-01", "note": "Office and manufacturing" }] }
 *   { "type": "photo-game", "title": "Guess the Baby", "photo": "slides/baby/2026-10.jpg", "rules": ["One guess per person"],
 *     "closes": "Guesses close Fri, Oct 16", "reveal": false, "answer": "", "winner": "" }
 *   (for photo-game, "title" IS shown: its last word goes orange on its own line.)
 *   { "type": "shoutout", "theme": "orange", "team": "MFG Team",
 *     "achievement": "Our Manufacturing Team hit its *on-time delivery targets* two weeks in a row!",
 *     "streak": { "done": 2, "unit": "Week", "next": "keep it going" },
 *     "message": "Your hard work is paying off.", "until": "2026-10-30" }
 *   (shoutout: "theme" is "orange" (default) or "navy"; "tag" and "cheer" are optional;
 *    "streak.done" 1-5 shows a chip per period in one row, 6-8 and 10 in two rows, 9 in three rows of 3,
 *    11+ at most 5 per row, rows spread evenly (11: 4 + 4 + 3).)
 *   { "type": "streak-milestone", "tag": "MFG Team · On-time delivery", "headline": "Ten weeks.\n*Every target hit.*",
 *     "sub": "Ten straight weeks of on-time delivery.", "count": 10, "unit": "Week", "label": "Weeks in a row" }
 *   (streak-milestone: "count" 1-15 draws a chip per period, five per row, and is the big number; above 15
 *    it warns and draws 15 chips. "\n" breaks the headline, its *accent* is gold. "unit" defaults to "Week",
 *    "label" to "Weeks in a row". Chips turn gold one by one, then the number rises in.)
 *   { "type": "photo-feature", "photo": "slides/c4c/2026-pumpkins.jpg", "photoPosition": "30% 50%",
 *     "label": "Our Carve 4 Cancer entry", "logo": "slides/c4c/carve4cancer-logo.png",
 *     "headline": "Thank you,\n*Vanessa!*", "body": "Vanessa painted our witch...",
 *     "partners": ["slides/c4c/wccf-logo.png"], "qr": { "src": "slides/c4c/vote-qr.svg", "caption": "Scan to vote" },
 *     "until": "2026-10-31" }
 *   (photo-feature: "photo" and "headline" are required; "\n" breaks the headline and the body;
 *    the headline's *accent* is navy on an orange block; "partners" is 0-2 logos in a top row beside "logo";
 *    "qr" is an optional code (with its own quiet zone) bottom left; a failed photo skips the
 *    slide, a failed logo or QR is just left out.)
 *   { "type": "results", "tag": "Carve 4 Cancer results", "photo": "slides/c4c/2026-pumpkins.jpg",
 *     "photoCaption": "Our entry", "number": "$15,072", "caption": "raised for ...", "note": "Thank you!",
 *     "categories": [{ "name": "Best Pumpkin", "winner": "Team A", "winnerNote": "...", "runnerUp": "Team B" }],
 *     "partners": ["slides/c4c/wccf-logo.png"], "until": "2026-11-13" }
 *   (results: "number" and 1-4 "categories" (each with "name" and "winner") are required;
 *    "number" counts up keeping any "$", "%" or "+"; "partners" is 0-2 logos bottom left;
 *    a failed photo or logo is just left out.)
 *   { "type": "accountability", "view": "overview" }
 *   { "type": "accountability", "view": "department", "department": "Manufacturing" }
 *   (accountability: both views read data/accountability.json: "asOf", "leadership" seats and
 *    "departments" (name, people, duties, seats). A seat is { "seat", "people", "duties", "under"? };
 *    an empty "people" list shows "Open seat", "under" names the seat it reports to in the same
 *    department. "department" is a departments[].name or "Leadership"; "url" overrides the data
 *    path for tests. A failed fetch or an unknown department skips the slide.)
 *
 * Each type is { render(slide, data), load?(slide), isActive?(slide) } and is
 * registered on window.RamstarTypes, which the player (index.html) looks up.
 */
(function () {
  "use strict";

  const types = (window.RamstarTypes = window.RamstarTypes || {});
  const DAY_MS = 24 * 60 * 60 * 1000;
  const LOGO = "assets/ramstar-logo.png";
  const LOGO_REVERSE = "assets/ramstar-logo-reverse.png"; // white outline and star, for navy
  const STAR_POINTS = "50,2 61.76,33.82 95.65,35.17 69.02,56.18 78.21,88.83 50,70 21.79,88.83 30.98,56.18 4.35,35.17 38.24,33.82";

  // ---------- small helpers ----------

  // Creates an element. Text is always set with textContent, never as HTML,
  // so nothing typed into slides.json can inject markup into the page.
  function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== "") node.textContent = String(text);
    return node;
  }

  function add(parent, ...children) {
    children.forEach((c) => { if (c) parent.appendChild(c); });
    return parent;
  }

  // Marks elements to rise in, in the order this is called: 300 ms, 600 ms, ...
  function sequencer() {
    let step = 0;
    function anim(node) {
      if (!node) return node;
      node.classList.add("t-in");
      node.style.setProperty("--d", `${300 + step * 300}ms`);
      step += 1;
      return node;
    }
    // When the last part has nearly finished rising in (ms after the slide appears).
    anim.lastLands = () => 300 + Math.max(0, step - 1) * 300 + 500;
    return anim;
  }

  // The background star fades in last, once every part has arrived.
  function starLast(root, anim) {
    root.style.setProperty("--star-at", `${anim.lastLands()}ms`);
    return root;
  }

  function star(className, color) {
    const wrap = h("div", `t-star ${className}`);
    wrap.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="${STAR_POINTS}"/></svg>`;
    return wrap;
  }

  // The corner logo. `bg` is what it sits on: "navy" gets the reverse logo
  // and "light" the original, both with no box; anything else (orange) keeps
  // the white badge. Same size and spot either way.
  function logoBadge(position, bg) {
    const bare = bg === "navy" || bg === "light";
    const badge = h("div", `t-logo t-logo--${position || "right"}${bare ? " t-logo--bare" : ""}`);
    const img = h("img");
    img.src = bg === "navy" ? LOGO_REVERSE : LOGO;
    img.alt = "Ramstar";
    badge.appendChild(img);
    return badge;
  }

  function tag(text, variant) {
    return h("div", `t-tag${variant ? " t-tag--" + variant : ""}`, text);
  }

  // "Happy *October*" -> October highlighted.
  function withAccent(className, text, tagName = "h1") {
    const node = h(tagName, className);
    String(text || "").split(/(\*[^*]+\*)/).forEach((part) => {
      if (!part) return;
      if (part.startsWith("*") && part.endsWith("*")) node.appendChild(h("span", "t-accent", part.slice(1, -1)));
      else node.appendChild(document.createTextNode(part));
    });
    return node;
  }

  // Wraps a slide's hero text in a span so the ambient "steel sheen" can sweep across it.
  function hero(tag, className, text) {
    const node = h(tag, className);
    const span = makeHero(h("span", null, text));
    node.appendChild(span);
    node.heroSpan = span;
    return node;
  }

  // Turns a text span into "hero" text that can carry the sheen:
  //   <span class="t-hero">
  //     <span class="t-hero-text">OCTOBER</span>
  //     <span class="t-sheen" aria-hidden="true"><span class="t-sheen-text">OCTOBER</span></span>
  //   </span>
  // The sheen is a copy of the text in the highlight colour, seen through a
  // narrow masked window that slides across. Only transforms move, so the
  // graphics chip does all the work and nothing is repainted (Fire Stick-friendly).
  function makeHero(span) {
    const text = span.textContent;
    span.classList.add("t-hero");
    span.replaceChildren(h("span", "t-hero-text", text));
    const sheen = h("span", "t-sheen");
    sheen.setAttribute("aria-hidden", "true");
    sheen.appendChild(h("span", "t-sheen-text", text));
    span.appendChild(sheen);
    return span;
  }

  // Updates hero text (and its sheen copy) in place.
  function setHeroText(span, text) {
    span.querySelectorAll(".t-hero-text, .t-sheen-text").forEach((n) => { n.textContent = text; });
  }
  window.RamstarHero = { makeHero, setHeroText };

  // "moment" = the one attention-catching event just before halfway through a slide:
  //   "sheen" (a glint across the hero text) or "beat" (a type-specific pulse),
  //   or "none". Each type has a default; a slide can override it with "moment".
  function slideRoot(theme, slide, defaultMoment) {
    const moment = (slide && slide.moment) || defaultMoment || "none";
    return h("div", `t-slide t-slide--${theme} m-${moment}`);
  }

  // Shared with other slide-type files (nfl.js), so every slide is built the same way.
  window.RamstarTemplates = { h, add, sequencer, starLast, star, logoBadge, tag, slideRoot };

  // Local midnight for "YYYY-MM-DD" (avoids the UTC off-by-one of new Date("2026-10-17")).
  function parseDay(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }

  function today() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function daysBetween(from, to) {
    return Math.round((to - from) / DAY_MS);
  }

  function preload(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(new Error(`Could not load ${src}`));
      img.src = src;
    });
  }

  // Counts a number up from 0 once the element has risen in.
  // Changing text forces the browser to lay out and repaint it, so the count
  // ticks about 12 times a second (like a mechanical counter) rather than on
  // every frame. That's ~6x less work on a Fire Stick, and it still reads as
  // a smooth count. A non-digit prefix or suffix ("$15,072", "98%", "1,200+")
  // stays fixed while the digits count; anything else (e.g. "12.5") is left as is.
  const COUNT_TICK_MS = 80;
  function countUp(heroSpan, finalText, delayMs) {
    const m = /^(\D*?)(\d[\d,]*)(\D*)$/.exec(String(finalText));
    if (!m) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, prefix, digits, suffix] = m;
    const target = Number(digits.replace(/,/g, ""));
    const withCommas = digits.includes(",");
    const format = (n) => prefix + (withCommas ? n.toLocaleString("en-US") : String(n)) + suffix;
    setHeroText(heroSpan, format(0));
    setTimeout(() => {
      const start = performance.now();
      const duration = 1400;
      const timer = setInterval(() => {
        const t = Math.min(1, (performance.now() - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setHeroText(heroSpan, format(Math.round(target * eased)));
        if (t >= 1) clearInterval(timer);
      }, COUNT_TICK_MS);
    }, delayMs);
  }

  // ---------- Party decorations (birthdays, anniversaries) ----------
  // Background party touches behind the names: "balloons" (faded
  // balloons rising), "confetti" (slow falling confetti), "cake" (a line-drawn
  // cake with flickering candles), or "none". Every moving piece is its own
  // small layer that only moves, turns or fades (the Fire Stick rule).

  const BD_COLORS = { orange: "#F7941D", white: "#FFFFFF", sky: "#6C9BE0", blue: "#3D7BDB" };

  // left px, width px, opacity, rise seconds, head start (0-1), colour, sway direction
  // Faded balloons are kept to blues and white on purpose: see-through orange
  // over navy mixes to a muddy brown, while blue-on-navy stays clean.
  const BALLOONS = [
    [90, 150, 0.26, 19, 0.05, "blue", "l"],
    [300, 120, 0.20, 23, 0.62, "sky", "r"],
    [500, 170, 0.14, 21, 0.33, "white", "l"],
    [720, 125, 0.22, 25, 0.84, "sky", "r"],
    [920, 185, 0.28, 18, 0.18, "blue", "l"],
    [1130, 135, 0.14, 22, 0.70, "white", "r"],
    [1330, 200, 0.24, 20, 0.45, "sky", "l"],
    [1560, 140, 0.28, 24, 0.93, "blue", "r"],
    [1740, 175, 0.15, 21, 0.25, "white", "l"],
    [1450, 110, 0.20, 26, 0.10, "sky", "r"],
  ];

  function balloonSvg() {
    return `<svg viewBox="0 0 100 200" aria-hidden="true">
      <path d="M50 4C24 4 8 26 8 52c0 30 24 52 42 58 18-6 42-28 42-58C92 26 76 4 50 4z" fill="currentColor"/>
      <ellipse cx="33" cy="34" rx="9" ry="15" transform="rotate(25 33 34)" fill="#FFFFFF" opacity="0.35"/>
      <path d="M44 117l6-8 6 8z" fill="currentColor"/>
      <path d="M50 117c-9 22 9 40-2 80" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>`;
  }

  const CONFETTI_COUNT = 30;

  // Tiny repeatable random numbers, so the confetti lands the same way every time.
  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cakeSvg() {
    // Outline-only, like the star watermark. Flames are separate (they move).
    return `<svg viewBox="0 0 400 460" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="5">
        <path d="M14 440h372"/>
        <rect x="46" y="300" width="308" height="130" rx="12"/>
        <rect x="96" y="200" width="208" height="100" rx="10"/>
        <rect x="140" y="128" width="16" height="72" rx="3"/>
        <rect x="192" y="118" width="16" height="82" rx="3"/>
        <rect x="244" y="128" width="16" height="72" rx="3"/>
      </g>
      <g stroke="#F7941D" stroke-width="5">
        <path d="M46 326c20 0 20 22 38 22s18-22 38-22 20 30 38 30 18-30 38-30 20 22 38 22 18-22 38-22 20 26 38 26 18-26 30-26"/>
        <path d="M96 222c16 0 16 18 30 18s14-18 30-18 16 24 30 24 14-24 30-24 16 18 30 18 14-18 28-18 10 14 20 14"/>
      </g>
      <g fill="#F7941D" fill-opacity="0.8" stroke="none">
        <circle cx="96" cy="392" r="6"/><circle cx="160" cy="392" r="6"/><circle cx="224" cy="392" r="6"/>
        <circle cx="288" cy="392" r="6"/><circle cx="140" cy="266" r="5"/><circle cx="200" cy="266" r="5"/><circle cx="260" cy="266" r="5"/>
      </g>
    </svg>`;
  }

  function sparkleSvg(color) {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20 12-2 18-8 20-20z" fill="${color}"/></svg>`;
  }

  function partyDecor(kind) {
    const wrap = h("div", `bd-decor bd-decor--${kind}`);
    if (kind === "balloons") {
      BALLOONS.forEach(([left, width, opacity, secs, head, color, dir]) => {
        const rise = h("div", "bd-balloon");
        rise.style.cssText = `left:${left}px;width:${width}px;height:${width * 2}px;opacity:${opacity};` +
          `color:${BD_COLORS[color]};animation-duration:${secs}s;animation-delay:${(-head * secs).toFixed(2)}s`;
        const sway = h("div", `bd-sway bd-sway--${dir}`);
        sway.style.animationDuration = `${(secs / 4).toFixed(2)}s`;
        sway.innerHTML = balloonSvg();
        rise.appendChild(sway);
        wrap.appendChild(rise);
      });
    } else if (kind === "confetti") {
      const rnd = seeded(1951);
      const colors = ["orange", "orange", "white", "sky"];
      for (let i = 0; i < CONFETTI_COUNT; i++) {
        const fall = h("div", `bd-confetti bd-confetti--${i % 2 ? "r" : "l"}`);
        const secs = 11 + rnd() * 7;
        const left = Math.round(40 + (i / CONFETTI_COUNT) * 1840 + rnd() * 60);
        fall.style.cssText = `left:${left}px;animation-duration:${secs.toFixed(2)}s;` +
          `animation-delay:${(-rnd() * secs).toFixed(2)}s`;
        const bit = h("div", "bd-bit");
        const round = rnd() < 0.3;
        const w = round ? 20 : 16 + Math.round(rnd() * 10);
        const ht = round ? 20 : 30 + Math.round(rnd() * 14);
        bit.style.cssText = `width:${w}px;height:${ht}px;border-radius:${round ? "50%" : "3px"};` +
          `background:${BD_COLORS[colors[Math.floor(rnd() * colors.length)]]};` +
          `opacity:${(0.7 + rnd() * 0.25).toFixed(2)};animation-duration:${(2.6 + rnd() * 2.4).toFixed(2)}s`;
        fall.appendChild(bit);
        wrap.appendChild(fall);
      }
    } else if (kind === "cake") {
      const cake = h("div", "bd-cake");
      cake.innerHTML = cakeSvg();
      // Flame centres in cake coordinates (candle tops)
      [[148, 128], [200, 118], [252, 128]].forEach(([x, y], i) => {
        const glow = h("div", "bd-glow");
        glow.style.cssText = `left:${x - 45}px;top:${y - 80}px;animation-delay:${i * 0.37}s`;
        const flame = h("div", "bd-flame");
        flame.style.cssText = `left:${x - 13}px;top:${y - 46}px;animation-delay:${i * 0.23}s`;
        flame.innerHTML = `<svg viewBox="0 0 26 44" aria-hidden="true"><path d="M13 0C17 12 26 20 26 30a13 13 0 0 1-26 0C0 20 9 12 13 0z" fill="#F7941D"/><path d="M13 16c2 6 6 10 6 16a6 6 0 0 1-12 0c0-6 4-10 6-16z" fill="#FFE2B8"/></svg>`;
        add(cake, glow, flame);
      });
      // Sparkles around the cake: left px, top px, size, colour, delay s
      [[-20, 40, 34, "#F7941D", 0], [360, 10, 26, "#FFFFFF", 0.9], [400, 200, 38, "#F7941D", 1.8],
       [-60, 250, 24, "#FFFFFF", 2.5], [330, 330, 20, "#6C9BE0", 1.3], [60, -40, 22, "#6C9BE0", 3.1]]
        .forEach(([x, y, size, color, delay]) => {
          const sp = h("div", "bd-sparkle");
          sp.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;animation-delay:${delay}s`;
          sp.innerHTML = sparkleSvg(color);
          cake.appendChild(sp);
        });
      wrap.appendChild(cake);
    }
    return wrap;
  }

  // ---------- Holiday decor for the event slide (docs/design/holiday-decor) ----------
  // "snow" (falling flakes behind the words), "lights" (a twinkling light
  // string across the top), "ornaments" (baubles hanging in the orange panel,
  // clear of the countdown). Placement is seeded, so every TV shows the same
  // picture; moving pieces only translate, rotate or fade (the Fire Stick rule).

  const HD_KINDS = ["snow", "lights", "ornaments"];
  const HD_SPLIT_X = 1280;   // where the navy panel ends and the orange one (640 px) starts
  const HD_FLAKES = 46;
  const HD_SWAG_SAG = 70;
  const HD_BULBS_PER_SWAG = 8;
  const HD_BULB_COLORS = ["#F7941D", "#FFFFFF", "#6C9BE0", "#FFD27A"];
  // left (px), string length, size, colour, swing delay (s)
  const HD_ORNAMENTS = [
    [1318, 150, 116, "#0E2A56", 0],
    [1462, 50, 88, "#FFFFFF", 0.8],
    [1606, 100, 104, "#0E2A56", 1.6],
    [1748, 30, 84, "#FFFFFF", 0.4]
  ];

  // "decor" is one name or a list; "none" and blanks are dropped, unknown names warned about.
  function holidayDecorKinds(decor) {
    const kinds = [];
    (Array.isArray(decor) ? decor : [decor]).forEach((d) => {
      const kind = String(d == null ? "" : d).trim().toLowerCase();
      if (!kind || kind === "none" || kinds.includes(kind)) return;
      if (HD_KINDS.includes(kind)) kinds.push(kind);
      else console.warn(`event: unknown decor "${d}" ignored`);
    });
    return kinds;
  }

  function flakeSvg() {
    return `<svg viewBox="-10 -10 20 20" aria-hidden="true"><g stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round">` +
      `<path d="M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5M-2.5-7.5 0-5 2.5-7.5M-2.5 7.5 0 5 2.5 7.5"/></g></svg>`;
  }

  function holidayDecor(kind) {
    const wrap = h("div", `hd-decor hd-decor--${kind}`);
    const rnd = seeded(1225);
    if (kind === "snow") {
      // About a third are line snowflakes (34-50 px), the rest soft dots (12-22 px).
      // Negative delays: it's already snowing when the slide appears.
      for (let i = 0; i < HD_FLAKES; i++) {
        const fall = h("div", `hd-flake-fall hd-flake-fall--${i % 2 ? "r" : "l"}`);
        const secs = 14 + rnd() * 10;
        const left = Math.round(20 + (i / HD_FLAKES) * 1880 + rnd() * 40);
        const delay = -rnd() * secs;
        // --hd-x/--hd-y: where the flake is at that delay, the still picture for reduced motion
        const at = -delay / secs;
        fall.style.cssText = `left:${left}px;animation-duration:${secs.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;` +
          `--hd-x:${Math.round((i % 2 ? 70 : -70) * at)}px;--hd-y:${Math.round(1200 * at)}px`;
        const flake = h("div", "hd-flake");
        const size = rnd() < 0.35 ? 34 + Math.round(rnd() * 16) : 12 + Math.round(rnd() * 10);
        const dot = size < 24;
        flake.style.cssText = `width:${size}px;height:${size}px;opacity:${(dot ? 0.35 + rnd() * 0.35 : 0.45 + rnd() * 0.3).toFixed(2)};` +
          `animation-duration:${(6 + rnd() * 6).toFixed(2)}s`;
        if (dot) flake.classList.add("hd-flake--dot"); else flake.innerHTML = flakeSvg();
        wrap.appendChild(add(fall, flake));
      }
    } else if (kind === "lights") {
      // Three swags across the top; the bulbs sit on each curve.
      let path = "";
      const bulbs = [];
      [[0, 640], [640, 1280], [1280, 1920]].forEach(([x0, x1]) => {
        const xm = (x0 + x1) / 2, ym = 6 + HD_SWAG_SAG * 2;
        path += `M${x0},6 Q${xm},${ym} ${x1},6 `;
        for (let k = 1; k <= HD_BULBS_PER_SWAG; k++) {
          const t = k / (HD_BULBS_PER_SWAG + 1);
          const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1;
          const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * ym + t * t * 6;
          bulbs.push([x, y]);
        }
      });
      const wire = h("div", "hd-wire");
      wire.innerHTML = `<svg viewBox="0 0 1920 160" width="1920" height="160" aria-hidden="true"><path d="${path}" fill="none" stroke="#06152E" stroke-width="4"/></svg>`;
      wrap.appendChild(wire);
      bulbs.forEach(([x, y], i) => {
        const c = HD_BULB_COLORS[i % HD_BULB_COLORS.length];
        const b = h("div", "hd-bulb");
        b.style.cssText = `left:${Math.round(x - 11)}px;top:${Math.round(y)}px;--c:${c};animation-delay:${((i * 0.37) % 2.4).toFixed(2)}s`;
        b.innerHTML = `<i class="hd-glow-dot"></i><svg viewBox="0 0 22 34" aria-hidden="true"><rect x="7" y="0" width="8" height="7" rx="1.5" fill="#06152E"/><path d="M11 6c6 0 10 8 10 15a10 10 0 0 1-20 0C1 14 5 6 11 6z" fill="${c}"/></svg>`;
        wrap.appendChild(b);
      });
    } else if (kind === "ornaments") {
      // Navy and white baubles; the highlight band is white on navy, orange on white.
      HD_ORNAMENTS.forEach(([x, len, size, color, delay]) => {
        const white = color === "#FFFFFF";
        const o = h("div", "hd-orn");
        o.style.cssText = `left:${x}px;animation-delay:${delay}s`;
        o.innerHTML = `<svg viewBox="0 0 100 ${len + 120}" width="${size}" height="${(len + 120) * size / 100}" aria-hidden="true">` +
          `<line x1="50" y1="0" x2="50" y2="${len}" stroke="#0E2A56" stroke-opacity="0.55" stroke-width="2.5"/>` +
          `<rect x="40" y="${len}" width="20" height="12" rx="2" fill="#0E2A56"/>` +
          `<circle cx="50" cy="${len + 58}" r="46" fill="${color}"/>` +
          `<path d="M14 ${len + 50}q36 -16 72 0" fill="none" stroke="${white ? "#F7941D" : "#FFFFFF"}" stroke-width="5" stroke-opacity="0.85"/>` +
          `<circle cx="34" cy="${len + 40}" r="9" fill="#FFFFFF" fill-opacity="${white ? 0 : 0.35}"/></svg>`;
        wrap.appendChild(o);
      });
    }
    return wrap;
  }

  // Snow sits behind the words: the flakes are split by x between the two
  // panels and each half goes in as the panel's first child (ambient.css
  // stacks it under the panel's text).
  function splitSnow(snow, main, side, splitX = HD_SPLIT_X) {
    const right = snow.cloneNode(false);
    [...snow.children].forEach((flake) => {
      const left = parseInt(flake.style.left, 10);
      if (left >= splitX) {
        flake.style.left = `${left - splitX}px`;
        right.appendChild(flake);
      }
    });
    main.insertBefore(snow, main.firstChild);
    side.insertBefore(right, side.firstChild);
  }

  // ---------- People of the month (birthdays, anniversaries) ----------
  // One layout for both: tag, "Happy ... *Month*", then up to 8 people in two
  // columns (tighter rows above 4), a party decoration behind and the beat
  // bumping each row in turn. `kind` names the star/frame classes; `extra`
  // optionally returns a second line to show under each name.
  function peopleSlide(slide, { kind, tagText, lead, decor, extra }) {
    const anim = sequencer();
    const month = slide.month || new Date().toLocaleDateString("en-US", { month: "long" });
    const people = Array.isArray(slide.people) ? slide.people.slice(0, 8) : [];
    const many = people.length > 4;
    const chosen = ["balloons", "confetti", "cake", "none"].includes(slide.decor) ? slide.decor : decor;
    const root = slideRoot("navy", slide, "beat");
    add(root, star(`t-star--${kind}`, "#194B98"));
    if (chosen !== "none") add(root, partyDecor(chosen));

    const frame = h("div", `t-frame t-frame--${kind}${many ? " t-frame--many" : ""}`);
    add(frame,
      anim(tag(slide.tag || tagText)),
      anim(withAccent("t-title t-title--150", slide.headline || `${lead}\n*${month}*`))
    );
    const accent = frame.querySelector(".t-accent");
    if (accent) makeHero(accent);
    const grid = anim(h("div", `t-names${many ? " t-names--many" : ""}`));
    people.forEach((p, i) => {
      const row = h("div", "t-name");
      row.style.setProperty("--i", i); // the beat bumps each name in turn
      const name = h("span", "t-name-text", p.name);
      name.dataset.label = p.name; // drawn again, orange, for the beat's highlight
      const more = extra && extra(p);
      add(row, h("span", "t-name-day", p.day), more ? add(h("div", "t-name-body"), name, more) : name);
      grid.appendChild(row);
    });
    add(frame, grid);
    add(root, frame, logoBadge("right", "navy"));
    starLast(root, anim);
    return root;
  }

  // ---------- Birthdays ----------

  types.birthdays = {
    render(slide) {
      return peopleSlide(slide, { kind: "birthdays", tagText: "Birthdays", lead: "Happy Birthday", decor: "balloons" });
    }
  };

  // ---------- Work anniversaries ----------
  // Under each name, "12 years" / "1 year"; decade anniversaries (10, 20, 30...)
  // also get a small filled star.

  function yearsLine(person) {
    const years = Number(person.years);
    if (!Number.isInteger(years) || years < 1) return null;
    const line = h("span", "t-name-years", `${years} ${years === 1 ? "year" : "years"}`);
    if (years % 10 === 0) {
      const mark = h("span", "t-name-years-star");
      mark.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${STAR_POINTS}" fill="#F7941D"/></svg>`;
      line.appendChild(mark);
    }
    return line;
  }

  types.anniversaries = {
    render(slide) {
      return peopleSlide(slide, {
        kind: "anniversaries", tagText: "Work Anniversaries", lead: "Happy Anniversary", decor: "confetti", extra: yearsLine
      });
    }
  };

  // ---------- Core Values Spotlight (docs/design/spotlight/README.md) ----------
  // One employee, two scenes that each take half the slide: the reveal (gold
  // name, value badges) and the story (what they did, a card per value that is
  // "earned" in turn). A gold frame with a light sweeping round it stays on
  // for the whole slide; "border": "static" stops the sweep for slow TVs.
  // Every timed part carries --at, its start in seconds within its scene;
  // scene 2 adds --half, which templates.css works out from the player's
  // --slide-dur, so the halves always follow the slide's real duration.

  const SPOT_NAME_SIZES = [200, 180, 160, 140];
  const SPOT_NAME_MAX_W = 1640;
  const SPOT_STORY_SIZES = [92, 80, 72, 64];
  const SPOT_LOGO_CLEAR = 24; // px kept between the cards and the corner logo

  function spotlightValues(slide) {
    const list = (Array.isArray(slide.values) ? slide.values : [])
      .filter((v) => v && String(v.name || "").trim());
    if (list.length > 3) console.warn(`spotlight: ${list.length} values given, showing the first 3`);
    return list.slice(0, 3);
  }

  function spotTimed(node, seconds, scene2) {
    node.style.setProperty("--at", scene2 ? `calc(var(--half) + ${seconds}s)` : `${seconds}s`);
    return node;
  }

  function spotKicker(className, ...parts) {
    const node = h("div", `t-spot-kicker ${className}`);
    parts.forEach((p) => node.appendChild(typeof p === "string" ? document.createTextNode(p) : p));
    return node;
  }

  // Name: 200 -> 180 -> 160 -> 140 px while wider than 1640 px (past 140 it may wrap).
  // Story: 92 -> 80 -> 72 -> 64 px while the cards would reach the corner logo.
  // Measured once in the hidden 1920x1080 box, like the value slide.
  function fitSpotlight(root, parts) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    const name = parts.name;
    for (let i = 1; i < SPOT_NAME_SIZES.length && name.scrollWidth > SPOT_NAME_MAX_W; i += 1) {
      name.style.fontSize = `${SPOT_NAME_SIZES[i]}px`;
    }
    if (name.scrollWidth > SPOT_NAME_MAX_W) name.classList.add("t-spot-name--wrap");
    const logoTop = () => parts.logo.getBoundingClientRect().top - root.getBoundingClientRect().top;
    const cardsBottom = () => {
      const r = parts.cards.getBoundingClientRect();
      return r.bottom - root.getBoundingClientRect().top;
    };
    for (let i = 1; i < SPOT_STORY_SIZES.length && cardsBottom() > logoTop() - SPOT_LOGO_CLEAR; i += 1) {
      parts.story.style.fontSize = `${SPOT_STORY_SIZES[i]}px`;
    }
    probe.remove();
    root.remove();
  }

  types.spotlight = {
    // Waits for the fonts so the fit rules measure real text; skips the slide
    // without a name or a value.
    load(slide) {
      if (!String(slide.name || "").trim()) return Promise.reject(new Error("spotlight: no name"));
      if (!spotlightValues(slide).length) return Promise.reject(new Error("spotlight: no values"));
      if (!document.fonts || !document.fonts.load) return null;
      return Promise.all([
        document.fonts.load(`800 ${SPOT_NAME_SIZES[0]}px "Barlow Condensed"`),
        document.fonts.load(`700 ${SPOT_STORY_SIZES[0]}px "Barlow"`),
        document.fonts.load(`500 48px "Barlow"`)
      ]).then(() => null, () => null); // no fonts (offline): show the slide anyway
    },
    render(slide) {
      const name = String(slide.name || "").trim();
      const values = spotlightValues(slide);
      const root = slideRoot("navy t-spot", slide, "none");
      if (slide.border === "static") root.classList.add("t-spot--static");

      const bgStar = h("div", "t-spot-star");
      bgStar.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="#F2C14E" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true"><polygon points="${STAR_POINTS}"/></svg>`;

      // Scene 1: the reveal
      const s1 = h("div", "t-spot-scene t-spot-s1");
      const nameNode = spotTimed(h("div", "t-spot-name t-spot-up t-spot-gold", name), 2.2);
      const badges = h("div", "t-spot-badges");
      values.forEach((v, i) => {
        const badge = spotTimed(h("div", "t-spot-badge t-spot-up"), 4.6 + 0.6 * i);
        add(badge, h("span", "t-spot-badge-star", "★"), h("span", null, String(v.name)));
        badges.appendChild(badge);
      });
      add(s1,
        h("div", "t-spot-rays"),
        spotTimed(spotKicker("t-spot-kicker--s1 t-spot-up", slide.kicker || "Core Values Spotlight"), 1.2),
        nameNode,
        spotTimed(h("div", "t-spot-thanks t-spot-up", slide.thanks || "Thank you for living our values."), 3.4),
        badges
      );

      // Scene 2: the story
      const s2 = h("div", "t-spot-scene t-spot-s2");
      const story = spotTimed(withAccent("t-spot-story t-spot-up", slide.story, "p"), 1.8, true);
      const cards = h("div", `t-spot-cards t-spot-cards--${values.length}`);
      values.forEach((v, i) => {
        const card = spotTimed(h("div", "t-spot-card t-spot-up"), 3.6 + 0.5 * i, true);
        const earnedAt = 5.6 + 2.2 * i;
        const check = spotTimed(h("div", "t-spot-check", "✓"), earnedAt, true);
        check.setAttribute("aria-hidden", "true");
        add(card,
          spotTimed(h("div", "t-spot-glow"), earnedAt, true),
          check,
          h("div", "t-spot-card-name", String(v.name)),
          v.line ? h("div", "t-spot-card-line", String(v.line)) : null
        );
        cards.appendChild(card);
      });
      add(s2,
        spotTimed(spotKicker("t-spot-kicker--s2 t-spot-up", "Why ", h("b", null, name), " is on the screen"), 1.0, true),
        slide.story ? story : null,
        cards
      );

      // The frame: a ring masked to its border, with the sweep rotating inside it.
      const frame = h("div", "t-spot-frame");
      add(frame, add(h("div", "t-spot-ring"), h("div", "t-spot-sweep")));

      const logo = logoBadge("right", "navy");
      const logoImg = logo.querySelector("img");
      logoImg.width = 1600; // the logo's real size, so the fit rules see its box before it loads
      logoImg.height = 635;

      add(root, bgStar, s1, s2, frame, logo);
      fitSpotlight(root, { name: nameNode, story, cards, logo });
      return root;
    }
  };

  // ---------- Milestone ----------

  types.milestone = {
    render(slide) {
      const anim = sequencer();
      const root = slideRoot("navy", slide, "beat");
      add(root, star("t-star--milestone", "#194B98"));
      const frame = h("div", "t-frame t-frame--center");
      const number = anim(hero("div", "t-big-number", slide.number));
      add(frame,
        anim(tag(slide.tag || "Milestone")),
        number,
        anim(h("div", "t-milestone-label", slide.label)),
        slide.note ? anim(h("p", "t-body t-body--48 t-muted", slide.note)) : null
      );
      countUp(number.heroSpan, slide.number || "", 600);
      add(root, frame, logoBadge("right", "navy"));
      starLast(root, anim);
      return root;
    }
  };

  // ---------- Company value ----------
  // Split panel: the value on navy at the left, examples of it on the right.

  // Fit rules from docs/design/value/README.md (all sizes in design px).
  const NAME_AREA = 600;  // the name's width inside the navy panel
  const NAME_MAX = 180;
  const NAME_MIN = 96;
  const EXAMPLE_SIZES = [50, 44, 40]; // gap 34 / 30 / 26, in templates.css
  const BADGE_CLEAR = 40; // the list ends this far above the logo badge

  // Rule 1: the name is the largest size, up to 180 px, at which its widest
  // word fits the 600 px area, so words never break mid-word. A first guess
  // from the canvas, then checked against real layout. (The holidays hero
  // name uses the same rule with its own sizes.)
  function fitName(name, text, area = NAME_AREA, max = NAME_MAX, min = NAME_MIN) {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `800 ${max}px "Barlow Condensed"`;
    const widest = Math.max(0, ...String(text || "").toUpperCase().split(/\s+/).map((w) => ctx.measureText(w).width));
    let size = widest ? Math.floor(max * area / widest) : max;
    size = Math.max(min, Math.min(max, size));
    name.style.fontSize = `${size}px`;
    while (size > min && name.scrollWidth > name.clientWidth) {
      size -= 1;
      name.style.fontSize = `${size}px`;
    }
  }

  // Rule 2: the examples list ends above the logo badge, stepping the text
  // down 50 -> 44 -> 40 px until it does. The column is centred, so an
  // overfull list also spills above the top edge.
  function fitExamples(label, list, badge) {
    const overlaps = () =>
      label.offsetTop < 0 || list.offsetTop + list.offsetHeight > badge.offsetTop - BADGE_CLEAR;
    for (let i = 1; i < EXAMPLE_SIZES.length && overlaps(); i += 1) {
      list.classList.remove(`t-examples--${EXAMPLE_SIZES[i - 1]}`);
      list.classList.add(`t-examples--${EXAMPLE_SIZES[i]}`);
    }
  }

  // Both rules are measured once, while the slide is built and before it
  // fades in: the slide is laid out in a hidden 1920x1080 box for a moment,
  // then handed to the player. offsetTop/offsetHeight are design pixels
  // relative to the slide, whatever the screen size.
  function fitValue(root, parts) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    fitName(parts.name, parts.text);
    if (parts.list) fitExamples(parts.label, parts.list, parts.badge);
    probe.remove();
    root.remove();
  }

  function bulletStar() {
    const node = h("span", "t-ex-star");
    node.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${STAR_POINTS}" fill="#F7941D"/></svg>`;
    return node;
  }

  types.value = {
    // Wait for the slide's fonts so the fit rules measure real text. Asking
    // for them by name also starts the download if no slide has used them yet.
    load() {
      if (!document.fonts || !document.fonts.load) return null;
      return Promise.all([
        document.fonts.load(`800 ${NAME_MAX}px "Barlow Condensed"`),
        document.fonts.load(`500 ${EXAMPLE_SIZES[0]}px "Barlow"`)
      ]).then(() => null, () => null); // no fonts (offline): show the slide anyway
    },
    render(slide) {
      const anim = sequencer();
      const root = slideRoot("light t-slide--value", slide, "beat");
      const examples = (Array.isArray(slide.examples) ? slide.examples : [])
        .map((e) => String(e || "").trim())
        .filter(Boolean)
        .slice(0, 5);

      const left = h("div", "t-value-left");
      const head = h("div", "t-row");
      add(head, tag(slide.tag || "Our Values"), slide.index ? h("div", "t-index", slide.index) : null);
      add(left, star("t-star--value", "#194B98"), anim(head));
      const main = h("div", "t-value-main");
      const name = anim(hero("h1", "t-title t-value-name", slide.name));
      add(main, name, anim(h("div", "t-rule")));
      add(left, main, h("div", "t-value-spacer"));

      const right = h("div", "t-value-right");
      const badge = logoBadge("right", "light");
      const parts = { name, text: slide.name, badge };
      if (examples.length) {
        const label = anim(h("div", "t-value-label", slide.label || "What it looks like here"));
        const list = h("ul", "t-examples");
        Object.assign(parts, { label, list });
        examples.forEach((text, i) => {
          const row = h("div", "t-ex-row");
          row.style.setProperty("--i", i); // the beat bumps each example in turn
          add(row, bulletStar(), h("span", "t-ex-text", text));
          list.appendChild(anim(add(h("li", "t-ex"), row)));
        });
        add(right, label, list);
      }
      add(root, left, right, badge);
      fitValue(root, parts);
      starLast(root, anim);
      return root;
    }
  };

  // ---------- Event countdown ----------

  // "games" style (docs/design/event-games/README.md): a laurel wreath of
  // pointed leaves, one branch up the left of a circle and its mirror image.
  // Static SVG built from numbers only. Each leaf carries --k (its pair, from
  // the bottom) so the leaves grow in pair by pair.
  const EG_SPLIT_X = 1220; // where the games style's dark panel (700 px) starts
  let laurelId = 0;
  function laurelSvg() {
    const id = `eg-gold-${(laurelId += 1)}`; // two layers can hold a wreath during the crossfade
    const cx = 300, cy = 300, r = 250, from = 100, to = 245, n = 9, leafW = 20, leafH = 62;
    const leafD = `M0,0 C${leafW},${-leafH * 0.35} ${leafW * 0.9},${-leafH * 0.8} 0,${-leafH} ` +
      `C${-leafW * 0.9},${-leafH * 0.8} ${-leafW},${-leafH * 0.35} 0,0Z`;
    const pt = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const f = (x) => x.toFixed(1);
    const leaf = (x, y, rot, sc, k) =>
      `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${sc.toFixed(2)})">` +
      `<path class="t-eg-leaf" style="--k:${k}" d="${leafD}" fill="url(#${id})"/></g>`;
    const [x1, y1] = pt(from), [x2, y2] = pt(to);
    let branch = `<path d="M${f(x1)},${f(y1)} A${r},${r} 0 0 1 ${f(x2)},${f(y2)}" fill="none" ` +
      `stroke="url(#${id})" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i < n; i += 1) {
      const a = from + (to - from) * (i + 0.4) / n;
      const [x, y] = pt(a);
      const sc = 1 - 0.25 * i / n; // leaves shrink toward the tip
      [-34, 34].forEach((off) => { branch += leaf(x, y, a + 180 + off, sc, i); });
    }
    branch += leaf(x2, y2, to + 180, 0.7, n); // the tip leaf
    // Small star at the bottom centre, same proportions as the prototype's.
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 20 * 0.42 : 20;
      pts.push(`${f(300 + rr * Math.cos(a))},${f(566 + rr * Math.sin(a))}`);
    }
    return `<svg class="t-eg-wreath" viewBox="0 0 600 600" aria-hidden="true">` +
      `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#FFE7A3"/>` +
      `<stop offset=".5" stop-color="#F2C14E"/><stop offset="1" stop-color="#C8901A"/></linearGradient></defs>` +
      `<g>${branch}</g><g transform="translate(600 0) scale(-1 1)">${branch}</g>` +
      `<polygon class="t-eg-leaf" style="--k:0" points="${pts.join(" ")}" fill="url(#${id})"/></svg>`;
  }

  function renderEventGames(slide) {
    const anim = sequencer();
    const day = parseDay(slide.date);
    const left = day ? daysBetween(today(), day) : null;
    const root = slideRoot("navy t-slide--event t-event--games", slide, "beat");

    // Star outline watermark behind the left text (a .t-star, so it fades in last and drifts).
    const mark = h("div", "t-star t-star--eg");
    mark.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="#F2C14E" stroke-opacity="0.10" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true"><polygon points="${STAR_POINTS}"/></svg>`;

    const main = h("div", "t-event-main t-eg-main");
    add(main,
      anim(h("div", "t-eg-kicker", slide.tag || "Save the date")),
      anim(withAccent("t-eg-name", slide.name)),
      anim(h("div", "t-eg-rule")),
      day ? anim(h("div", "t-eg-date", day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }))) : null,
      (slide.time || slide.location)
        ? anim(h("div", "t-eg-where t-muted", [slide.time, slide.location].filter(Boolean).join(" · ")))
        : null,
      slide.note ? anim(h("p", "t-body t-body--44 t-muted t-eg-note", slide.note)) : null
    );

    const side = h("div", "t-event-side t-eg-side");
    const wreath = h("div", "t-eg-wreath-box");
    wreath.innerHTML = laurelSvg();
    const cd = h("div", "t-eg-cd");
    if (left === 0) {
      add(cd, hero("div", "t-event-today t-eg-today", "Today"));
    } else if (left !== null) {
      add(cd, hero("div", "t-event-n t-eg-n", String(left)), h("div", "t-event-unit t-eg-unit", left === 1 ? "Day to go" : "Days to go"));
    } else {
      add(cd, h("div", "t-event-unit t-eg-unit t-eg-save", "Save the date"));
    }
    add(side, h("div", "t-eg-hairline"), wreath, anim(cd));

    add(root, mark, main, side, logoBadge("right", "navy"));
    holidayDecorKinds(slide.decor).forEach((kind) => {
      if (kind === "snow") {
        root.classList.add("t-event--snow");
        splitSnow(holidayDecor(kind), main, side, EG_SPLIT_X);
      } else {
        add(root, holidayDecor(kind));
      }
    });
    starLast(root, anim);
    return root;
  }

  // Title, with an optional graphic beside it ("art": "slides/....svg").
  // load() preloads the art; if it failed, the title shows alone.
  function eventHead(slide, anim, data) {
    const title = h("h1", "t-title t-title--150", slide.name);
    if (!slide.art || (data && data.artFailed)) return anim(title);
    const img = h("img", "t-event-art");
    img.src = slide.art;
    img.alt = "";
    return add(h("div", "t-event-head"), anim(title), anim(img));
  }

  types.event = {
    // Hide automatically after the event day unless an explicit "end" is set.
    isActive(slide) {
      const day = parseDay(slide.date);
      if (!day || slide.end) return true;
      return today() <= day;
    },
    // Preload the art so it never pops in late; a broken image drops only the art, not the slide.
    load(slide) {
      if (!slide.art || slide.style === "games") return null;
      return preload(slide.art).then(
        () => null,
        (err) => {
          console.warn(`event "${slide.title || slide.name}": ${err.message}; showing it without art`);
          return { artFailed: true };
        }
      );
    },
    render(slide, data) {
      if (slide.style === "games") return renderEventGames(slide);
      const anim = sequencer();
      const day = parseDay(slide.date);
      const left = day ? daysBetween(today(), day) : null;
      const root = slideRoot("navy t-slide--event", slide, "beat");

      const main = h("div", "t-event-main");
      const when = h("div", "t-event-when");
      add(when,
        day ? h("div", null, day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })) : null,
        (slide.time || slide.location)
          ? h("div", "t-muted", [slide.time, slide.location].filter(Boolean).join(" · "))
          : null
      );
      add(main,
        anim(tag(slide.tag || "Coming Up")),
        eventHead(slide, anim, data),
        anim(when),
        slide.note ? anim(h("p", "t-body t-body--44 t-muted", slide.note)) : null
      );

      const side = h("div", "t-event-side");
      add(side, star("t-star--event", "#FFAE4A"));
      if (left === 0) {
        add(side, anim(hero("div", "t-event-today", "Today")));
      } else if (left !== null) {
        const n = anim(hero("div", "t-event-n", String(left)));
        add(side, n, anim(h("div", "t-event-unit", left === 1 ? "Day to go" : "Days to go")));
      } else {
        add(side, anim(h("div", "t-event-unit", "Save the date")));
      }
      add(root, main, side, logoBadge("right"));
      holidayDecorKinds(slide.decor).forEach((kind) => {
        if (kind === "snow") {
          root.classList.add("t-event--snow");
          splitSnow(holidayDecor(kind), main, side);
        } else {
          add(root, holidayDecor(kind));
        }
      });
      starLast(root, anim);
      return root;
    }
  };

  // ---------- Upcoming holidays ----------
  // Countdown to the next paid holiday, the next shutdown, and the two
  // holidays after it. Dates are typed in once a year from HR's schedule
  // (see docs/design/holidays/README.md).

  const HOL_NAME_MAX = 150;
  const HOL_NAME_MIN = 96;
  const HOL_CARD_SIZES = [40, 34, 30];  // card name steps, in templates.css
  const SHUTDOWN_WINDOW_DAYS = 120;     // a shutdown shows once it starts within this many days

  function holidayList(slide) {
    return (Array.isArray(slide.holidays) ? slide.holidays : [])
      .map((x) => {
        const date = parseDay(x && x.date);
        if (!date || !x.name) return null;
        const observed = parseDay(x.observed);
        // Still upcoming until both the real day and the day off have passed.
        const lastDay = observed && observed > date ? observed : date;
        return { name: String(x.name), note: x.note, date, observed, lastDay };
      })
      .filter(Boolean)
      .sort((a, b) => a.date - b.date);
  }

  // What the slide shows on a given day (local midnight): the hero holiday
  // and its countdown, up to two cards after it, and the shutdown line.
  function holidaysModel(slide, day) {
    const upcoming = holidayList(slide).filter((x) => x.lastDay >= day);
    if (!upcoming.length) return null;
    const next = upcoming[0];
    // Count to the real date; once that has passed, to the observed day off.
    const target = next.date >= day ? next.date : next.observed;
    const horizon = new Date(day.getFullYear(), day.getMonth(), day.getDate() + SHUTDOWN_WINDOW_DAYS);
    const shutdown = (Array.isArray(slide.shutdowns) ? slide.shutdowns : [])
      .map((x) => ({ name: x && x.name, note: x && x.note, from: parseDay(x && x.from), to: parseDay(x && x.to) }))
      .filter((x) => x.from && x.to && x.to >= day && x.from <= horizon)
      .sort((a, b) => a.from - b.from)[0] || null;
    return { day, next, days: daysBetween(day, target), cards: upcoming.slice(1, 3), shutdown };
  }

  const fmt = (date, opts) => date.toLocaleDateString("en-US", opts);
  const longDate = (d) => fmt(d, { weekday: "long", month: "long", day: "numeric" });   // Monday, October 12
  const shortDate = (d) => fmt(d, { weekday: "short", month: "short", day: "numeric" }); // Thu, Dec 24
  const weekday = (d) => fmt(d, { weekday: "short" });                                  // Thu

  function holidayCard(x, day, i) {
    const card = h("div", "t-hol-card");
    const row = h("div", "t-hol-card-row");
    row.style.setProperty("--i", i); // the beat bumps each card in turn
    const cal = h("div", "t-hol-cal");
    add(cal, h("div", "t-hol-cal-m", fmt(x.date, { month: "short" })), h("div", "t-hol-cal-d", x.date.getDate()));
    let sub;
    if (x.observed && x.observed.getTime() !== x.date.getTime()) {
      sub = `${weekday(x.date)} · observed ${weekday(x.observed)} ${fmt(x.observed, { month: "short", day: "numeric" })}`;
    } else {
      const n = daysBetween(day, x.date);
      sub = `${weekday(x.date)} · ${n === 1 ? "tomorrow" : `in ${n} days`}`;
    }
    const text = h("div", "t-hol-card-text");
    add(text, h("span", "t-hol-card-name", x.name), h("span", "t-hol-card-sub", sub));
    add(row, cal, text);
    return add(card, row);
  }

  // Fit rules: the hero name shrinks to fit its column like the value name
  // (150 -> 96 px); card names never wrap, stepping 40 -> 34 -> 30 px and
  // only then cut short with "...". Measured once in the hidden 1920x1080 box.
  function fitHolidays(root, name, text, info) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    fitName(name, text, info.clientWidth, HOL_NAME_MAX, HOL_NAME_MIN);
    root.querySelectorAll(".t-hol-card-name").forEach((node) => {
      for (let i = 1; i < HOL_CARD_SIZES.length && node.scrollWidth > node.clientWidth; i += 1) {
        node.classList.remove(`t-hol-card-name--${HOL_CARD_SIZES[i - 1]}`);
        node.classList.add(`t-hol-card-name--${HOL_CARD_SIZES[i]}`);
      }
    });
    probe.remove();
    root.remove();
  }

  types.holidays = {
    // Hides itself once the last holiday (and its observed day) has passed.
    isActive(slide) {
      return holidaysModel(slide, today()) !== null;
    },
    load(slide) {
      if (!holidaysModel(slide, today())) return Promise.reject(new Error("No upcoming holidays"));
      return types.value.load(); // same fonts, so the fit is measured on real text
    },
    render(slide) {
      const model = holidaysModel(slide, today());
      const anim = sequencer();
      const root = slideRoot("navy t-slide--holidays", slide, "beat");
      add(root, star("t-star--holidays", "#194B98"));
      const frame = h("div", "t-hol-frame");

      const head = h("div", "t-hol-head");
      add(head, anim(tag(slide.tag || "Upcoming Holidays")));
      add(frame, head);
      if (!model) return add(root, frame, logoBadge("right", "navy"));
      const { day, next, days, cards, shutdown } = model;

      const main = h("div", "t-hol-main");
      const count = h("div", "t-hol-count");
      if (days === 0) {
        add(count, anim(hero("div", "t-hol-n t-hol-n--today", "Today")));
      } else {
        add(count, anim(hero("div", "t-hol-n", String(days))), anim(h("div", "t-hol-unit", days === 1 ? "day to go" : "days to go")));
      }
      const info = h("div", "t-hol-info");
      const name = hero("h1", "t-title t-hol-name", next.name);
      const when = h("div", "t-hol-when");
      add(when,
        h("span", "t-hol-date", longDate(next.date)),
        next.observed && next.observed.getTime() !== next.date.getTime()
          ? h("span", "t-hol-observed", `Observed ${shortDate(next.observed)}`)
          : null,
        h("span", "t-hol-badge", next.note || "Paid holiday")
      );
      add(info, anim(h("div", "t-hol-label", days === 0 ? "Enjoy the day" : "Next holiday")), anim(name), anim(when));
      add(main, count, info);
      add(frame, main);

      if (shutdown) {
        const line = h("div", "t-hol-shut");
        add(line,
          h("span", "t-hol-shut-name", shutdown.name || "Shutdown"),
          h("span", null, shutdown.from <= day
            ? `Until ${shortDate(shutdown.to)}`
            : `${shortDate(shutdown.from)} – ${shortDate(shutdown.to)}`),
          shutdown.note ? h("span", "t-hol-shut-note", shutdown.note) : null
        );
        add(frame, anim(line));
      }
      if (cards.length) {
        const grid = h("div", "t-hol-cards");
        cards.forEach((x, i) => grid.appendChild(anim(holidayCard(x, day, i))));
        add(frame, grid);
      }
      add(root, frame, logoBadge("right", "navy"));
      fitHolidays(root, name, next.name, info);
      starLast(root, anim);
      return root;
    }
  };

  // ---------- Safety ----------

  types.safety = {
    render(slide) {
      const anim = sequencer();
      const root = slideRoot("orange", slide, "beat");
      add(root, star("t-star--safety", "#FFAE4A"));
      const frame = h("div", "t-frame t-frame--safety");

      // Either a fixed number ("days": 123) or computed from the last incident date ("since").
      let days = slide.days;
      const since = parseDay(slide.since);
      if (since) days = Math.max(0, daysBetween(since, today()));

      const counter = h("div", "t-safety-counter");
      const number = hero("div", "t-safety-number", days !== undefined ? String(days) : "");
      add(counter, number, withAccent("t-safety-label", slide.label || "Days without a\nlost-time incident"));
      add(frame, anim(tag(slide.tag || "Safety First", "navy")), anim(counter));
      if (days !== undefined) countUp(number.heroSpan, String(days), 600);

      if (slide.tip) {
        const tip = h("div", "t-safety-tip");
        const tipLabel = h("div", "t-safety-tip-label", slide.tipLabel || "Tip of the week");
        tipLabel.dataset.label = tipLabel.textContent; // drawn again, white, for the beat's flash
        add(tip, tipLabel, h("div", "t-safety-tip-text", slide.tip));
        add(frame, anim(tip));
      }
      add(root, frame, logoBadge("right"));
      starLast(root, anim);
      return root;
    }
  };
  // ---------- Logo ----------
  //   { "type": "logo", "intro": "answer" | "sweep" | "drumroll" | "curtain",
  //     "lead": "It's a great day at", "accent": "great" }
  // "intro" can also be a list, e.g. ["answer", "sweep"]: the slide then
  // uses the next intro in the list each time it comes round in the loop.
  // Logo slides hide the progress bar for a clean look (class no-progress).
  // A brand break: the words of "lead" arrive one at a time and the logo
  // completes the sentence; the "accent" word is highlighted. Layout, timings
  // and easings follow docs/design/logo-great-day/prototype.html. Every intro
  // animates only movement and fading, and the slide leaves with the player's
  // plain crossfade (no part-out exit).
  const LOGO_INTROS = {
    // theme: slide background; logo: the logo for that background;
    // start/gap: when the first word lands and the spacing between words (ms)
    answer:   { theme: "navy",  logo: LOGO_REVERSE, start: 1500, gap: 600 },
    sweep:    { theme: "light", logo: LOGO,         start: 1500, gap: 600 },
    drumroll: { theme: "navy",  logo: LOGO_REVERSE, start: 1900, gap: 700 },
    curtain:  { theme: "navy",  logo: LOGO,         start: 1500, gap: 600 }
  };
  const LOGO_WORDS = 5;           // the design's timings are for a five-word lead
  const introTurns = new Map();   // how many times each intro list has been shown

  // Picks this showing's intro: a single name, or the next one from a list.
  function pickIntro(slide) {
    const list = (Array.isArray(slide.intro) ? slide.intro : [slide.intro])
      .filter((name) => Object.prototype.hasOwnProperty.call(LOGO_INTROS, name));
    if (list.length === 0) return "answer";
    const key = list.join(",");
    const turn = introTurns.get(key) || 0;
    introTurns.set(key, turn + 1);
    return list[turn % list.length];
  }

  // Compares words ignoring case and punctuation ("GREAT!" matches "great").
  const bareWord = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

  // The sentence as word spans, each with its arrival time in --d.
  // The first word matching the accent gets .lg-acc.
  function logoWords(words, accent, cls, delayAt) {
    let accented = false;
    return words.map((w, i) => {
      const isAccent = !accented && accent !== "" && bareWord(w) === accent;
      if (isAccent) accented = true;
      const word = h("span", isAccent ? `${cls} lg-acc` : cls, w);
      word.style.setProperty("--d", `${delayAt(i)}ms`);
      return word;
    });
  }

  function logoImg(src) {
    const img = h("img", "lg-img");
    img.src = src;
    img.alt = "Ramstar";
    return img;
  }

  types.logo = {
    load() {
      return Promise.all([preload(LOGO), preload(LOGO_REVERSE)]);
    },
    render(slide) {
      const intro = pickIntro(slide);
      const spec = LOGO_INTROS[intro];
      const lead = String(slide.lead || "It's a great day at").trim();
      const words = lead.split(/\s+/);
      const accent = bareWord(slide.accent == null ? "great" : slide.accent);
      const root = slideRoot(`${spec.theme} lg lg--${intro} no-progress`, slide, "none");
      // The logo arrives after the last word, so a longer or shorter lead
      // moves it by whole word steps (no shift for the five-word default).
      root.style.setProperty("--shift", `${(words.length - LOGO_WORDS) * spec.gap}ms`);

      const line = h("div", "lg-line");
      add(line, ...logoWords(words, accent, "lg-w", (i) => spec.start + i * spec.gap));

      if (intro === "answer") {
        // The line rises in word by word, lifts up, and the logo answers below.
        const logo = h("div", "lg-logo");
        logo.appendChild(logoImg(spec.logo));
        add(root, line, logo, h("div", "lg-rule"));
      } else if (intro === "sweep") {
        // A window slides right while the logo inside slides left by the same
        // amount, so the logo stays put and is uncovered (like the sheen).
        const win = h("div", "lg-win");
        const inner = h("div", "lg-win-in");
        inner.appendChild(logoImg(spec.logo));
        win.appendChild(inner);
        add(root, line, win, h("div", "lg-rule"));
      } else if (intro === "drumroll") {
        // Each word flashes huge centre stage while the line builds small at
        // the top; then the logo slams in with a ring bursting behind it.
        const big = h("div", "lg-big");
        add(big, ...logoWords(words, accent, "lg-flash", (i) => 1500 + i * spec.gap));
        const ringWrap = h("div", "lg-ringwrap");
        ringWrap.appendChild(h("div", "lg-ring"));
        const logo = h("div", "lg-logo");
        logo.appendChild(logoImg(spec.logo));
        add(root, big, line, ringWrap, logo);
      } else {
        // curtain: a white panel sweeps up with the logo as the line lifts away.
        const lift = h("div", "lg-lift");
        lift.appendChild(line);
        const panel = h("div", "lg-panel");
        panel.appendChild(logoImg(spec.logo));
        add(root, lift, panel);
      }
      return root;
    }
  };

  // ---------- Photo game ("guess the baby") ----------
  // A tilted photo frame on navy, from docs/design/baby-game. Two states,
  // chosen by "reveal": the game (title, numbered rules, closing time) and
  // the reveal (the answer, and the winner if given). The frame stays put
  // between the two, so flipping "reveal" feels like the same slide.

  const PG_RULE_SIZES = [42, 40, 38, 36, 34]; // all rules shrink together, then "…"
  const PG_ANSWER_MAX = 170;
  const PG_ANSWER_MIN = 100;
  const PG_ANSWER_STEP = 4;
  const PG_RULES_MAX = 5;

  function photoFrame(src) {
    const wrap = h("div", "t-pg-frame-wrap"); // rises in
    const frame = h("div", "t-pg-frame");     // settles into its tilt
    const img = h("img", "t-pg-photo");
    img.src = src;
    img.alt = "";
    add(frame, img, h("div", "t-pg-caption", "Who is it?"));
    wrap.appendChild(frame);
    return wrap;
  }

  // "Guess the Baby" -> "Guess the" / "*Baby*": the last word on its own line, in orange.
  function gameTitle(text) {
    const words = String(text || "Guess the Baby").replace(/\*/g, "").trim().split(/\s+/);
    const last = words.pop();
    return withAccent("t-title t-pg-title", words.length ? `${words.join(" ")}\n*${last}*` : `*${last}*`);
  }

  // Fit rules (docs/design/baby-game/README.md), measured once in the hidden
  // 1920x1080 box, like the value slide: rules step 42 -> 34 px together until
  // the widest fits (CSS ends anything longer in "…"); the answer steps
  // 170 -> 100 px until it fits its column.
  function fitPhotoGame(root, rules, answer) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    if (rules) {
      const texts = [...rules.querySelectorAll(".t-pg-rule-text")];
      const over = () => texts.some((t) => t.scrollWidth > t.clientWidth + 1);
      for (const size of PG_RULE_SIZES) {
        rules.style.setProperty("--rule-size", `${size}px`);
        if (!over()) break;
      }
    }
    if (answer) {
      const text = answer.firstChild; // CSS ends it in "…" if still too long at 100 px
      let size = PG_ANSWER_MAX;
      answer.style.fontSize = `${size}px`;
      while (size > PG_ANSWER_MIN && text.scrollWidth > text.clientWidth + 1) {
        size = Math.max(PG_ANSWER_MIN, size - PG_ANSWER_STEP);
        answer.style.fontSize = `${size}px`;
      }
    }
    probe.remove();
    root.remove();
  }

  types["photo-game"] = {
    // The photo must load, or the slide is skipped. Fonts are waited for so
    // the fit rules measure real text; without them the slide still shows.
    load(slide) {
      if (!slide.photo) return Promise.reject(new Error("photo-game slide has no photo"));
      const fonts = document.fonts && document.fonts.load
        ? Promise.all([
          document.fonts.load(`800 ${PG_ANSWER_MAX}px "Barlow Condensed"`),
          document.fonts.load(`600 ${PG_RULE_SIZES[0]}px "Barlow"`)
        ]).catch(() => null)
        : null;
      return Promise.all([preload(slide.photo), fonts]).then(() => null);
    },

    render(slide) {
      const answerText = String(slide.answer || "").trim();
      const reveal = slide.reveal === true && answerText !== "";
      if (slide.reveal === true && !reveal) {
        console.warn("photo-game: \"reveal\" is true but \"answer\" is empty; showing the game instead");
      }

      const anim = sequencer();
      const root = slideRoot("navy t-slide--pg", slide, "beat");

      if (reveal) {
        const col = h("div", "t-pg-reveal");
        const answer = h("h1", "t-pg-answer");
        answer.appendChild(h("span", "t-pg-answer-text", answerText)); // the beat bumps this once
        const winner = String(slide.winner || "").trim();
        const logo = h("img", "t-pg-reveal-logo");
        logo.src = LOGO_REVERSE;
        logo.alt = "Ramstar";
        add(root, star("t-star--pg-reveal", "#194B98"), anim(photoFrame(slide.photo)));
        add(col,
          anim(h("div", "t-pg-kicker", "The baby was…")),
          anim(answer),
          anim(h("div", "t-pg-bar")),
          winner ? anim(h("p", "t-pg-winner", `Winner: ${winner}`)) : null);
        add(root, col, anim(logo));
        fitPhotoGame(root, null, answer);
        return starLast(root, anim);
      }

      let rules = (Array.isArray(slide.rules) ? slide.rules : []).map((r) => String(r || "").trim()).filter(Boolean);
      if (rules.length > PG_RULES_MAX) {
        console.warn(`photo-game: ${rules.length} rules given, showing the first ${PG_RULES_MAX}`);
        rules = rules.slice(0, PG_RULES_MAX);
      }

      const col = h("div", "t-pg-col");
      add(root, star("t-star--pg-game", "#194B98"), anim(photoFrame(slide.photo)));
      add(col, anim(tag(slide.tag || "Game time")), anim(gameTitle(slide.title)));
      const list = h("ol", "t-pg-rules");
      rules.forEach((text, i) => {
        const row = h("div", "t-pg-rule-row");
        row.style.setProperty("--i", i); // the beat bumps each rule in turn
        add(row, h("span", "t-pg-rule-n", String(i + 1)), h("span", "t-pg-rule-text", text));
        list.appendChild(anim(add(h("li", "t-pg-rule"), row)));
      });
      const foot = h("div", "t-pg-foot");
      const logo = h("img", "t-pg-foot-logo");
      logo.src = LOGO_REVERSE;
      logo.alt = "Ramstar";
      add(foot, slide.closes ? h("span", "t-pg-closes", slide.closes) : h("span"), logo);
      add(col, list, h("div", "t-pg-spacer"), anim(foot));
      add(root, col);
      fitPhotoGame(root, list, null);
      return starLast(root, anim);
    }
  };

  // ---------- Team shout-out ----------
  // A team achievement with an optional streak, on orange (default) or navy.
  // Layout, colours and fit rules follow docs/design/shoutout/README.md.
  // On orange nothing is orange or white-on-orange: emphasis comes from navy
  // blocks, weight and the accent's underline.

  const SO_HEAD_MAX = 150;
  const SO_HEAD_MIN = 110;
  const SO_HEAD_STEP = 4;
  const SO_HEAD_AREA = 1680;
  const SO_ACH_SIZES = [54, 50, 46]; // at most 2 lines
  const SO_MSG_SIZES = [40, 36, 34]; // at most 3 lines
  const SO_CHIP_SIZES = [50, 46, 42, 38, 34]; // done chips, until the row fits SO_HEAD_AREA
  const SO_MAX_CHIPS = 5; // one row
  const SO_PAD_BOTTOM = 84;
  const SO_TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="4,12.5 9.5,18 20,6.5"/></svg>';

  // Up to 5 completed periods get a chip each in one row ("Week 1".."Week 5");
  // 6-8 and 10 get a chip each in two rows (the top row takes the extra one when odd),
  // 9 in three rows of 3; from 11 on, at most 5 per row in as few rows as that
  // takes, spread evenly (11: 4 + 4 + 3, 12: 4 + 4 + 4, 16: 4 x 4). The dashed "next"
  // chip ("Week 3 · keep it going") follows when streak.next is set, beside the
  // rows when there are several. --i orders the beat (row by row, next chip last).
  function streakChips(streak) {
    const done = Number(streak.done);
    if (!Number.isInteger(done) || done < 1) {
      if (streak.done !== undefined) console.warn(`shoutout: streak.done must be a whole number of 1 or more, got ${JSON.stringify(streak.done)}`);
      return null;
    }
    const unit = String(streak.unit || "Week").trim();
    const next = String(streak.next || "").trim();
    const chips = [];
    for (let i = 1; i <= done; i += 1) chips.push(["done", `${unit} ${i}`]);
    if (next) chips.push(["next", `${unit} ${done + 1} · ${next}`]);
    const grid = done > SO_MAX_CHIPS;
    const row = h("div", grid ? "t-so-streak t-so-streak--grid" : "t-so-streak");
    const weeks = grid ? h("div", "t-so-weeks") : null;
    if (weeks) {
      const rows = done === 9 ? 3 : done <= 10 ? 2 : Math.ceil(done / SO_MAX_CHIPS); // 9: a 3x3 square
      weeks.style.setProperty("--cols", Math.ceil(done / rows));
      row.appendChild(weeks);
    }
    chips.forEach(([kind, label], i) => {
      const chip = h("div", `t-so-chip t-so-chip--${kind}`);
      chip.style.setProperty("--i", i); // the beat bumps each chip in turn
      if (kind === "done") chip.innerHTML = SO_TICK;
      chip.appendChild(h("span", null, label));
      (weeks && kind === "done" ? weeks : row).appendChild(chip);
    });
    return row;
  }

  // Lines of text in a block, from its height and line-height (design px).
  function lineCount(node) {
    return Math.round(node.offsetHeight / parseFloat(getComputedStyle(node).lineHeight));
  }

  // Fit rules, measured once in the hidden 1920x1080 box like the value slide:
  // 1. both headline lines shrink together 150 -> 110 px (4 px steps) until
  //    neither is wider than 1680 px; 2. the achievement steps 54 -> 50 -> 46 px
  //    until it is at most 2 lines; 3. the done streak chips step 50 -> 34 px
  //    (4 px steps) until the row is no wider than 1680 px; 4. the message
  //    steps 40 -> 36 -> 34 px until it is at most 3 lines; 5. if the foot
  //    reaches into the bottom padding and the chips are in rows, they keep
  //    stepping down (to 34 px), then the headline (to 110 px, 4 px steps), then
  //    the message (to 34 px), until it fits; 6. if it still does, the message is
  //    dropped rather than overlap.
  function fitShoutout(root, { frame, team, cheer, ach, streak, msg, foot }) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    for (let size = SO_HEAD_MAX; size >= SO_HEAD_MIN; size -= SO_HEAD_STEP) {
      root.style.setProperty("--so-h", `${size}px`);
      if (team.offsetWidth <= SO_HEAD_AREA && cheer.offsetWidth <= SO_HEAD_AREA) break;
    }
    for (const size of SO_ACH_SIZES) {
      root.style.setProperty("--so-a", `${size}px`);
      if (lineCount(ach) <= 2) break;
    }
    if (streak) {
      const first = streak.firstElementChild;
      const last = streak.lastElementChild;
      const fits = () => last.offsetLeft + last.offsetWidth - first.offsetLeft <= SO_HEAD_AREA;
      for (const size of SO_CHIP_SIZES) {
        root.style.setProperty("--so-c", `${size}px`);
        if (fits()) break;
      }
      if (!fits()) console.warn("shoutout: the streak chips are wider than the slide even at their smallest");
    }
    if (msg) {
      for (const size of SO_MSG_SIZES) {
        root.style.setProperty("--so-m", `${size}px`);
        if (lineCount(msg) <= 3) break;
      }
      const overflows = () => foot.offsetTop + foot.offsetHeight > frame.clientHeight - SO_PAD_BOTTOM;
      if (streak && streak.classList.contains("t-so-streak--grid") && overflows()) {
        const current = parseFloat(root.style.getPropertyValue("--so-c")) || SO_CHIP_SIZES[0];
        for (const size of SO_CHIP_SIZES.filter((s) => s < current)) {
          root.style.setProperty("--so-c", `${size}px`);
          if (!overflows()) break;
        }
        const headNow = parseFloat(root.style.getPropertyValue("--so-h")) || SO_HEAD_MAX;
        for (let size = headNow - SO_HEAD_STEP; size >= SO_HEAD_MIN && overflows(); size -= SO_HEAD_STEP) {
          root.style.setProperty("--so-h", `${size}px`);
        }
        const msgNow = parseFloat(root.style.getPropertyValue("--so-m")) || SO_MSG_SIZES[0];
        for (const size of SO_MSG_SIZES.filter((s) => s < msgNow)) {
          if (!overflows()) break;
          root.style.setProperty("--so-m", `${size}px`);
        }
      }
      if (overflows()) {
        console.warn("shoutout: not enough room for the message; it is left out");
        msg.remove();
      }
    }
    probe.remove();
    root.remove();
  }

  types.shoutout = {
    // Shout-outs go stale: hide the slide after "until" (if set).
    isActive(slide) {
      const until = parseDay(slide.until);
      return !until || today() <= until;
    },
    // Wait for the fonts so the fit rules measure real text; without them the slide still shows.
    load() {
      if (!document.fonts || !document.fonts.load) return null;
      return Promise.all([
        document.fonts.load(`800 ${SO_HEAD_MAX}px "Barlow Condensed"`),
        document.fonts.load(`700 ${SO_CHIP_SIZES[0]}px "Barlow Condensed"`), // the navy "next" chip
        document.fonts.load(`600 ${SO_ACH_SIZES[0]}px "Barlow"`),
        document.fonts.load(`800 ${SO_ACH_SIZES[0]}px "Barlow"`),
        document.fonts.load(`500 ${SO_MSG_SIZES[0]}px "Barlow"`)
      ]).then(() => null, () => null);
    },
    render(slide) {
      const orange = slide.theme !== "navy";
      const anim = sequencer();
      const root = slideRoot(`${orange ? "orange" : "navy"} t-slide--shoutout`, slide, "beat");
      const frame = h("div", "t-so-frame");

      const head = h("h1", "t-so-head");
      const team = h("span", "t-so-team", `${String(slide.team || "").trim()} —`);
      const cheer = h("span", "t-so-cheer", slide.cheer || "Way to go!");
      add(head, team, h("br"), cheer);

      // Hyphens inside the *accent* become non-breaking, so the phrase stays on one line.
      const achText = String(slide.achievement || "").replace(/\*[^*]+\*/g, (m) => m.replace(/-/g, "‑"));
      const ach = withAccent("t-so-ach", achText, "p");
      const streak = slide.streak && typeof slide.streak === "object" ? streakChips(slide.streak) : null;
      if (streak && streak.classList.contains("t-so-streak--grid")) frame.classList.add("t-so-frame--grid"); // tighter gaps for the second row

      const foot = h("div", "t-so-foot");
      const msg = slide.message ? h("p", "t-so-msg", slide.message) : null;
      const logo = h("div", "t-so-logo");
      const img = h("img");
      img.src = LOGO_REVERSE;
      img.alt = "Ramstar";
      img.width = 1600; // the logo's real size, so the fit rules see its height before it loads
      img.height = 635;
      logo.appendChild(img);

      add(frame,
        anim(tag(slide.tag || "Team shout-out", orange ? "navy" : null)),
        anim(head),
        anim(ach),
        anim(streak),
        h("div", "t-so-spacer"),
        add(foot, anim(msg), anim(logo)));
      add(root, star("t-star--shoutout", orange ? "#FFAE4A" : "#194B98"), frame);
      fitShoutout(root, { frame, team, cheer, ach, streak, msg, foot });
      return starLast(root, anim);
    }
  };

  // ---------- Streak milestone ----------
  // A big streak (e.g. MFG's 10 weeks of on-time delivery): a chip per period
  // turns gold left to right behind a white cut line, then the big gold count
  // rises in. Layout and motion follow docs/design/streak-milestone/README.md.
  // Gold is reserved for this type.

  const SM_MAX = 15;          // five chips per row, three rows at most
  const SM_GOLD_START = 1900; // ms: the chip grid (4th part, 1200 ms + 700 ms rise) has landed
  const SM_GOLD_STEP = 350;   // ms between chips
  const SM_NUM_AFTER = 500;   // ms after the last chip starts
  const SM_LABEL_AFTER = 500; // ms after the number starts

  // One chip: the steel outline, the gold layer that slides over it (a clip
  // wrapper and a counter-sliding copy, so the text never squashes), and the cut line.
  function smChip(label, i) {
    const chip = h("div", "t-sm-chip");
    chip.style.setProperty("--i", i);
    const face = () => {
      const ck = h("span", "t-sm-ck");
      ck.innerHTML = SO_TICK; // static SVG, so the tick doesn't depend on the TV's fonts
      return [h("span", "t-sm-w", label), ck];
    };
    const gold = h("div", "t-sm-gold");
    gold.setAttribute("aria-hidden", "true");
    const goldIn = add(h("div", "t-sm-gold-in"), ...face());
    add(chip, ...face(), add(gold, goldIn), h("div", "t-sm-cut"));
    return chip;
  }

  types["streak-milestone"] = {
    load() {
      if (!document.fonts || !document.fonts.load) return null;
      return Promise.all([
        document.fonts.load('800 120px "Barlow Condensed"'),
        document.fonts.load('700 26px "Barlow Condensed"'),
        document.fonts.load('500 40px "Barlow"')
      ]).then(() => null, () => null);
    },
    render(slide) {
      let count = Math.floor(Number(slide.count));
      if (!(count >= 1)) {
        console.warn(`streak-milestone: "count" should be a whole number from 1 to ${SM_MAX}; showing 1`);
        count = 1;
      }
      const chips = Math.min(count, SM_MAX);
      if (count > SM_MAX) console.warn(`streak-milestone: "count" ${count} is above ${SM_MAX}; showing ${SM_MAX} chips`);
      const unit = String(slide.unit || "Week").trim();

      const anim = sequencer();
      const root = slideRoot("navy t-slide--streak", slide, "none");
      const main = h("div", "t-sm-main");
      const grid = h("div", "t-sm-grid");
      for (let i = 0; i < chips; i += 1) grid.appendChild(smChip(`${unit} ${i + 1}`, i));
      add(main,
        anim(tag(slide.tag || "Streak milestone")),
        anim(withAccent("t-title t-sm-head", slide.headline || "")),
        anim(slide.sub ? h("p", "t-sm-sub", slide.sub) : null),
        anim(grid));

      // The number follows the last chip, whatever the count.
      const numAt = SM_GOLD_START + (chips - 1) * SM_GOLD_STEP + SM_NUM_AFTER;
      const labelAt = numAt + SM_LABEL_AFTER;
      root.style.setProperty("--sm-start", `${SM_GOLD_START}ms`);
      root.style.setProperty("--sm-num-at", `${numAt}ms`);
      root.style.setProperty("--sm-label-at", `${labelAt}ms`);
      root.style.setProperty("--star-at", `${labelAt + 600}ms`); // the star still comes last

      const big = add(h("div", "t-sm-big"),
        h("div", "t-sm-num", String(count)),
        h("div", "t-sm-label", slide.label || "Weeks in a row"));
      return add(root, star("t-star--streak", "rgba(255,255,255,0.10)"), main, big, logoBadge("right", "navy"));
    }
  };

  // ---------- Photo feature ----------
  // A big photo on the left with a thank-you or story on a white panel.
  // Layout, fit rules and motion follow docs/design/photo-feature/README.md.

  const PF_HEAD_MAX = 104;
  const PF_HEAD_MIN = 60;
  const PF_HEAD_STEP = 4;
  const PF_HEAD_AREA = 560; // panel content width
  const PF_BODY_SIZES = [36, 32, 30];
  const PF_PAD_BOTTOM = 64;
  const PF_PARTNERS_MAX = 2;

  // Loads an image and resolves its natural size. The fit is measured right
  // after render(), so the img tags get these as width/height and lay out at
  // their real size even before the browser has decoded them.
  function imageSize(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ src, w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => reject(new Error(`Could not load ${src}`));
      img.src = src;
    });
  }

  function sizedImg(className, info, alt) {
    const img = h("img", className);
    img.src = info.src;
    img.alt = alt || "";
    if (info.w && info.h) { img.width = info.w; img.height = info.h; }
    return img;
  }

  // Logos and the QR code are optional: one that fails to load is left out, not fatal.
  // `type` names the slide type in the warning.
  function optionalImage(src, what, type = "photo-feature") {
    return imageSize(src).catch(() => {
      console.warn(`${type}: could not load ${what} ${src}; it is left out`);
      return null;
    });
  }

  // Fit rules, measured once in the hidden 1920x1080 box like the shoutout:
  // 1. the headline (every line, including the accent block) shrinks
  //    104 -> 60 px in 4 px steps until it fits 560 px; still too wide at
  //    60 px, the accent may wrap; 2. the body steps 36 -> 32 -> 30 px until
  //    the footer ends inside the bottom padding; 3. if it still doesn't,
  //    the top row (event and partner logos) is dropped.
  function fitPhotoFeature(root, { panel, head, body, foot, top }) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    const accents = [...head.querySelectorAll(".t-accent")];
    const fits = () => head.scrollWidth <= PF_HEAD_AREA + 1 && accents.every((a) => a.offsetWidth <= PF_HEAD_AREA + 1);
    let fit = false;
    for (let size = PF_HEAD_MAX; size >= PF_HEAD_MIN; size -= PF_HEAD_STEP) {
      root.style.setProperty("--pf-h", `${size}px`);
      if ((fit = fits())) break;
    }
    if (!fit) head.classList.add("t-pf-head--wrap");
    const over = () => foot.offsetTop + foot.offsetHeight > panel.clientHeight - PF_PAD_BOTTOM + 1;
    if (body) {
      for (const size of PF_BODY_SIZES) {
        root.style.setProperty("--pf-b", `${size}px`);
        if (!over()) break;
      }
    }
    if (over() && top) {
      console.warn("photo-feature: content too tall; the top row of logos is left out");
      top.remove();
    }
    probe.remove();
    root.remove();
  }

  types["photo-feature"] = {
    // Thank-yous go stale: hide the slide after "until" (if set).
    isActive(slide) {
      const until = parseDay(slide.until);
      return !until || today() <= until;
    },
    // The photo must load, or the slide is skipped; logos and the QR are optional.
    // Fonts are waited for so the fit rules measure real text.
    load(slide) {
      if (!slide.photo) return Promise.reject(new Error("photo-feature slide has no photo"));
      if (!String(slide.headline || "").trim()) return Promise.reject(new Error("photo-feature slide has no headline"));
      let partners = (Array.isArray(slide.partners) ? slide.partners : []).filter(Boolean);
      if (partners.length > PF_PARTNERS_MAX) {
        console.warn(`photo-feature: ${partners.length} partner logos given, showing the first ${PF_PARTNERS_MAX}`);
        partners = partners.slice(0, PF_PARTNERS_MAX);
      }
      const qrSrc = slide.qr && slide.qr.src;
      if (slide.qr && !qrSrc) console.warn("photo-feature: qr has no src; it is left out");
      const fonts = document.fonts && document.fonts.load
        ? Promise.all([
          document.fonts.load(`800 ${PF_HEAD_MAX}px "Barlow Condensed"`),
          document.fonts.load(`700 40px "Barlow Condensed"`),
          document.fonts.load(`500 ${PF_BODY_SIZES[0]}px "Barlow"`)
        ]).catch(() => null)
        : null;
      return Promise.all([
        preload(slide.photo),
        slide.logo ? optionalImage(slide.logo, "event logo") : null,
        Promise.all(partners.map((src) => optionalImage(src, "partner logo"))),
        optionalImage(LOGO, "logo"),
        qrSrc ? optionalImage(qrSrc, "QR code") : null,
        fonts
      ]).then(([, logo, partnerInfo, ramstar, qr]) => ({ logo, partners: partnerInfo.filter(Boolean), ramstar, qr }));
    },

    render(slide, data) {
      const info = data || {};
      const anim = sequencer();
      const root = slideRoot("light t-slide--pf", slide, "sheen");

      // The push-in grows from the same focus point the crop keeps.
      const position = String(slide.photoPosition || "50% 50%");
      const photo = h("div", "t-pf-photo");
      const img = h("img", "t-pf-img");
      img.src = slide.photo;
      img.alt = "";
      img.style.objectPosition = position;
      img.style.transformOrigin = position;
      const label = slide.label ? h("div", "t-pf-label", slide.label) : null;
      add(photo, img, label);

      const panel = h("div", "t-pf-panel");

      // Top row: the event logo, then the partner logos beside it.
      const logos = [info.logo && sizedImg("t-pf-logo", info.logo),
        ...(info.partners || []).map((p) => sizedImg("t-pf-partner", p))].filter(Boolean);
      const top = logos.length ? add(h("div", "t-pf-top"), ...logos) : null;

      // "\n" breaks the line (white-space: pre-line). The accent keeps the
      // orange block; its text sits in an inner hero span so the sheen
      // lines up with the text, not the block's padding.
      const head = withAccent("t-pf-head", slide.headline);
      head.querySelectorAll(".t-accent").forEach((accent) => {
        const inner = h("span", null, accent.textContent);
        accent.replaceChildren(inner);
        makeHero(inner);
      });
      const body = slide.body ? h("p", "t-pf-body", slide.body) : null;

      // Footer: the optional QR code on the left, the Ramstar logo on the right.
      // The QR rises in with the footer and then never moves: phones can't
      // focus on a moving code.
      const qr = info.qr ? add(h("div", "t-pf-qr"), sizedImg("t-pf-qr-img", info.qr),
        slide.qr.caption ? h("div", "t-pf-qr-cap", slide.qr.caption) : null) : null;
      const ramstar = sizedImg("t-pf-ramstar", info.ramstar || { src: LOGO }, "Ramstar");
      const foot = add(h("div", "t-pf-foot"), qr, ramstar);

      const first = anim(top || head);
      add(panel, first, top ? anim(head) : null, anim(body), h("div", "t-pf-spacer"), anim(foot));
      if (label) { // rises with the panel's first item
        label.classList.add("t-in");
        label.style.setProperty("--d", first.style.getPropertyValue("--d"));
      }

      add(root, photo, panel);
      fitPhotoFeature(root, { panel, head, body, foot, top });
      return root;
    }
  };

  // ---------- Results ----------
  // The outcome of a fundraiser or contest on navy: a tilted photo, one big
  // number, and 1-4 category cards with a winner and a runner-up.
  // Layout, fit rules and motion follow docs/design/results/README.md.

  const RS_NUM_MAX = 210;
  const RS_NUM_MIN = 140;
  const RS_NUM_STEP = 10;
  const RS_CARD_SIZES = [[38, 28], [34, 26], [30, 24]]; // winner / runner-up px, stepped together
  const RS_CATS_MAX = 4;
  const RS_PARTNERS_MAX = 2;
  const RS_FOOT_GAP = 24; // the card row ends at least this far above the footer
  const RS_WIN_STAR = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${STAR_POINTS}" fill="#F7941D"/></svg>`;

  // Categories need a name and a winner; the rest are dropped, extras past 4 ignored.
  function resultCategories(slide) {
    const all = Array.isArray(slide.categories) ? slide.categories : [];
    const valid = all.filter((c) => {
      const ok = c && String(c.name || "").trim() && String(c.winner || "").trim();
      if (!ok) console.warn("results: a category without a name or winner is left out", c);
      return ok;
    });
    if (valid.length > RS_CATS_MAX) console.warn(`results: ${valid.length} categories given, showing the first ${RS_CATS_MAX}`);
    return valid.slice(0, RS_CATS_MAX);
  }

  function resultCard(c, i) {
    const cell = h("div", "t-res-cell"); // carries the entrance
    const card = h("div", "t-res-card"); // carries the beat, so the whole card bumps
    card.style.setProperty("--i", i);
    const win = h("div", "t-res-win");
    win.innerHTML = RS_WIN_STAR;
    win.appendChild(h("div", "t-res-win-name", c.winner));
    const winWrap = add(h("div"), win, c.winnerNote ? h("div", "t-res-win-note", c.winnerNote) : null);
    let run = null;
    if (String(c.runnerUp || "").trim()) {
      run = h("div", "t-res-run");
      add(run, h("b", null, "Runner-up "), document.createTextNode(c.runnerUp));
    }
    add(card, h("div", "t-res-cat", c.name), winWrap, run);
    return add(cell, card);
  }

  // Fit rules, measured once in the hidden 1920x1080 box like the shoutout:
  // 1. the number shrinks 210 -> 140 px (10 px steps) until it fits the
  //    headline column on one line; 2. winner/runner-up sizes step together
  //    38/28 -> 34/26 -> 30/24 px until the card row ends 24 px above the
  //    footer; 3. if it still doesn't, every runner-up is clamped to 2 lines.
  function fitResults(root, { head, number, cards, foot }) {
    const probe = h("div", "t-measure");
    probe.appendChild(root);
    document.body.appendChild(probe);
    for (let size = RS_NUM_MAX; size >= RS_NUM_MIN; size -= RS_NUM_STEP) {
      root.style.setProperty("--rs-n", `${size}px`);
      if (number.scrollWidth <= head.clientWidth) break;
    }
    const over = () => cards.offsetTop + cards.offsetHeight > foot.offsetTop - RS_FOOT_GAP;
    for (const [w, r] of RS_CARD_SIZES) {
      root.style.setProperty("--rs-w", `${w}px`);
      root.style.setProperty("--rs-r", `${r}px`);
      if (!over()) break;
    }
    if (over()) {
      cards.classList.add("t-res-cards--clamp");
      console.warn("results: category text too long; runner-ups clamped to 2 lines");
    }
    probe.remove();
    root.remove();
  }

  types.results = {
    // Results go stale: hide the slide after "until" (if set).
    isActive(slide) {
      const until = parseDay(slide.until);
      return !until || today() <= until;
    },
    // The number and at least one category are required (or the slide is
    // skipped); the photo and logos are optional and just left out if they
    // fail. Fonts are waited for so the fit rules measure real text.
    load(slide) {
      if (!String(slide.number || "").trim()) return Promise.reject(new Error("results slide has no number"));
      const categories = resultCategories(slide);
      if (!categories.length) return Promise.reject(new Error("results slide has no categories with a name and winner"));
      let partners = (Array.isArray(slide.partners) ? slide.partners : []).filter(Boolean);
      if (partners.length > RS_PARTNERS_MAX) {
        console.warn(`results: ${partners.length} partner logos given, showing the first ${RS_PARTNERS_MAX}`);
        partners = partners.slice(0, RS_PARTNERS_MAX);
      }
      const fonts = document.fonts && document.fonts.load
        ? Promise.all([
          document.fonts.load(`800 ${RS_NUM_MAX}px "Barlow Condensed"`),
          document.fonts.load(`700 30px "Barlow Condensed"`),
          document.fonts.load(`700 ${RS_CARD_SIZES[0][0]}px "Barlow"`),
          document.fonts.load(`600 44px "Barlow"`),
          document.fonts.load(`500 ${RS_CARD_SIZES[0][1]}px "Barlow"`)
        ]).catch(() => null)
        : null;
      return Promise.all([
        slide.photo ? optionalImage(slide.photo, "photo", "results") : null,
        Promise.all(partners.map((src) => optionalImage(src, "partner logo", "results"))),
        optionalImage(LOGO_REVERSE, "logo", "results"),
        fonts
      ]).then(([photo, partnerInfo, ramstar]) => ({ photo, partners: partnerInfo.filter(Boolean), ramstar, categories }));
    },

    render(slide, data) {
      const info = data || {};
      const categories = info.categories || resultCategories(slide);
      const anim = sequencer();
      const root = slideRoot("navy t-slide--results", slide, "beat");
      add(root, star("t-star--results", "#194B98"));

      // The wrapper rises in; the frame inside keeps its tilt.
      if (info.photo) {
        const frame = h("div", "t-res-frame");
        add(frame, sizedImg("t-res-photo", info.photo), slide.photoCaption ? h("div", "t-res-cap", slide.photoCaption) : null);
        add(root, add(anim(h("div", "t-res-frame-wrap")), frame));
      } else {
        root.classList.add("t-res--nophoto");
      }

      const head = h("div", "t-res-head");
      const numberText = String(slide.number).trim();
      const number = hero("div", "t-res-number", numberText);
      add(head,
        anim(tag(slide.tag || "Results")),
        anim(number),
        slide.caption ? anim(h("div", "t-res-caption", slide.caption)) : null,
        slide.note ? anim(h("div", "t-res-note", slide.note)) : null);

      const cards = h("div", "t-res-cards");
      cards.style.setProperty("--cols", categories.length);
      categories.forEach((c, i) => cards.appendChild(anim(resultCard(c, i))));

      // Footer: partner logos on white cards (left), reverse Ramstar logo (right).
      const partners = (info.partners || []).length
        ? add(h("div", "t-res-partners"), ...info.partners.map((p) => add(h("div", "t-res-partner"), sizedImg(null, p))))
        : h("div");
      const ramstar = sizedImg("t-res-ramstar", info.ramstar || { src: LOGO_REVERSE }, "Ramstar");
      const foot = anim(add(h("div", "t-res-foot"), partners, ramstar));

      add(root, head, cards, foot);
      fitResults(root, { head, number, cards, foot });
      countUp(number.heroSpan, numberText, parseInt(number.style.getPropertyValue("--d"), 10));
      return starLast(root, anim);
    }
  };

  // ---------- Accountability chart (docs/design/accountability) ----------
  // Two views of one data file, data/accountability.json: "overview" (every
  // seat on one screen) and "department" (one department, or "Leadership",
  // per slide). Six slides share one fetch per refresh, like nfl.json.

  const AC_URL = "data/accountability.json";
  const AC_CACHE_MINUTES = 5; // the playlist's refreshMinutes
  const AC_LOGO_GAP = 30;     // nothing comes closer than this to the corner logo
  const AC_OV_BOTTOM = 1040;  // overview columns end above this
  const AC_OV_SIZES = [[27, 23], [25, 21], [23, 20]];                  // seat / people
  const AC_DP_SIZES = [[32, 24, 22], [30, 22, 20], [28, 21, 19]];     // seat / people / duties
  const AC_DP_COMPACT = [[30, 22, 21], [28, 21, 19]];                 // step 4: duties inline
  const acCache = new Map(); // url -> { json, fetchedAt }

  async function acFetch(url) {
    const now = Date.now();
    const hit = acCache.get(url);
    if (hit && now - hit.fetchedAt < AC_CACHE_MINUTES * 60 * 1000) return hit.json;
    try {
      const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}t=${now}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`accountability: ${url} returned HTTP ${response.status}`);
      const json = await response.json();
      if (!json || !Array.isArray(json.leadership) || !Array.isArray(json.departments)) {
        throw new Error(`accountability: ${url} has no leadership or departments list`);
      }
      acCache.set(url, { json, fetchedAt: now });
      return json;
    } catch (err) {
      if (hit) { // network blip: the last good chart is still right
        console.warn("accountability: refresh failed, using cached data:", err);
        return hit.json;
      }
      throw err;
    }
  }

  const acPeople = (list) => (Array.isArray(list) && list.length ? list.join(" · ") : null);
  // Overview: groups over two shrink to a count ("8 people") so a column never overflows.
  const acShortPeople = (list) => (Array.isArray(list) && list.length > 2 ? `${list.length} people` : acPeople(list));
  // An empty people list is an open seat.
  const acPeopleEl = (className, list) => {
    const text = acPeople(list);
    return text ? h("div", className, text) : h("div", `${className} t-ac-open`, "Open seat");
  };
  // Depth of a seat inside its department, from the "under" chain (indent stops at 2).
  function acDepth(seat, seats) {
    let d = 0;
    for (let s = seat; s && s.under && d < 2; s = seats.find((x) => x.seat === s.under)) d += 1;
    return d;
  }
  // Overview order: each seat followed by the seats under it.
  function acOrdered(seats) {
    const out = [];
    const addSeat = (s) => { out.push(s); seats.filter((x) => x.under === s.seat && !out.includes(x)).forEach(addSeat); };
    seats.filter((s) => !s.under || !seats.some((x) => x.seat === s.under)).forEach(addSeat);
    return out;
  }
  function acAsOf(iso) {
    const day = parseDay(iso);
    return day ? `As of ${day.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : null;
  }

  // Box of a node in design pixels relative to the slide (offsets ignore the --k scale).
  function acBox(node, root) {
    let left = 0, top = 0;
    for (let n = node; n && n !== root; n = n.offsetParent) { left += n.offsetLeft; top += n.offsetTop; }
    return { left, top, right: left + node.offsetWidth, bottom: top + node.offsetHeight };
  }
  // True when a node comes within AC_LOGO_GAP of the corner logo.
  function acHitsLogo(node, logo, root) {
    const a = acBox(node, root), b = acBox(logo, root);
    return a.right > b.left - AC_LOGO_GAP && a.bottom > b.top - AC_LOGO_GAP;
  }

  function acOverview(root, data, anim) {
    add(root, star("t-star--acct-ov", "#163A72"));
    add(root, anim(add(h("div", "t-ac-ov-top"), tag("Accountability Chart"), h("div", "t-ac-asof", acAsOf(data.asOf)))));

    const lead = h("div", "t-ac-ov-lead");
    data.leadership.forEach((s, i) => {
      if (i) lead.appendChild(h("div", "t-ac-ov-link"));
      add(lead, add(h("div", "t-ac-lead-card"), h("div", "t-ac-lead-seat", s.seat), acPeopleEl("t-ac-lead-name", s.people)));
    });
    // The stem and bar rise in with the leadership cards.
    add(root, anim(add(h("div", "t-ac-ov-leadwrap"), lead, h("div", "t-ac-ov-stem"), h("div", "t-ac-ov-bar"))));

    const cols = h("div", "t-ac-ov-cols");
    data.departments.forEach((d, i) => {
      const inner = h("div", "t-ac-col"); // carries the beat; the wrapper carries the entrance
      inner.style.setProperty("--i", i);
      const head = add(h("div", "t-ac-ov-head"), h("div", "t-ac-ov-dept", d.name), acPeopleEl("t-ac-ov-leader", d.people));
      const list = h("div", "t-ac-ov-seats");
      const seats = Array.isArray(d.seats) ? d.seats : [];
      acOrdered(seats).forEach((s) => {
        const people = acShortPeople(s.people);
        add(list, add(h("div", `t-ac-ov-seat t-ac-l${acDepth(s, seats)}`),
          h("div", "t-ac-ov-name", s.seat),
          people ? h("div", "t-ac-ov-people", people) : h("div", "t-ac-ov-people t-ac-open", "Open seat")));
      });
      cols.appendChild(anim(add(h("div", "t-ac-ov-col"), add(inner, head, list))));
    });
    add(root, cols);
    return cols;
  }

  // Fit (overview): seat/people sizes step 27/23 -> 25/21 -> 23/20 px until no
  // column runs past y 1040 or into the logo.
  function acFitOverview(root, cols, logo) {
    const over = () => [...cols.children].some((c) => acBox(c, root).bottom > AC_OV_BOTTOM || acHitsLogo(c, logo, root));
    let fits = false;
    for (const [s, p] of AC_OV_SIZES) {
      cols.style.setProperty("--ac-os", `${s}px`);
      cols.style.setProperty("--ac-op", `${p}px`);
      if ((fits = !over())) break;
    }
    if (!fits) console.warn("accountability: overview too full for one screen");
  }

  function acDepartment(root, data, model, anim) {
    add(root, star("t-star--acct-dp", "#194B98"));
    const d = model.dept;
    const head = h("div", "t-ac-dp-head");
    add(head, tag(`Accountability Chart · ${model.index + 1} of ${model.count}`));
    const title = add(h("div", "t-ac-dp-title"), h("div", "t-ac-dp-name", d.name));
    if (!model.leadership) title.appendChild(h("div", "t-ac-dp-led", `Led by ${acPeople(d.people) || "an open seat"}`));
    add(head, title);
    if (!model.leadership && Array.isArray(d.duties) && d.duties.length) {
      add(head, add(h("div", "t-ac-dp-duties"), h("b", null, "Accountable for"), document.createTextNode(d.duties.join(" · "))));
    }
    add(root, anim(head));

    const seats = model.leadership ? data.leadership : (Array.isArray(d.seats) ? d.seats : []);
    const grid = h("div", `t-ac-grid${model.leadership ? " t-ac-grid--lead" : ""}`);
    grid.style.setProperty("--cols", model.leadership ? 2 : seats.length <= 6 ? 3 : 4);
    seats.forEach((s, i) => {
      const card = h("div", `t-ac-card${model.leadership ? " t-ac-card--big" : ""}`); // carries the beat
      card.style.setProperty("--i", i);
      add(card, h("div", "t-ac-seat", s.seat), s.under ? h("div", "t-ac-under", `Reports to ${s.under}`) : null, acPeopleEl("t-ac-people", s.people));
      const ul = h("ul", "t-ac-duties");
      (Array.isArray(s.duties) ? s.duties : []).forEach((x) => ul.appendChild(h("li", null, x)));
      if (ul.children.length) card.appendChild(ul);
      grid.appendChild(anim(add(h("div", "t-ac-cell"), card))); // the cell carries the entrance
    });
    add(root, grid);
    return { head, grid };
  }

  // Fit (department): the grid starts 30 px below the header. Card text steps
  // 32/24/22 -> 30/22/20 -> 28/21/19 px until the cards fit the grid and clear
  // the logo; then (step 4) the duties run inline ("a · b · c") at 30/22/21,
  // then 28/21/19. Still too full: a console warning.
  function acFitDepartment(root, { head, grid }, logo) {
    grid.style.setProperty("--ac-gt", `${head.offsetTop + head.offsetHeight + 30}px`);
    const over = () => grid.scrollHeight > grid.clientHeight + 1 ||
      [...grid.children].some((c) => acHitsLogo(c, logo, root));
    const size = ([s, p, du]) => {
      grid.style.setProperty("--ac-cs", `${s}px`);
      grid.style.setProperty("--ac-cp", `${p}px`);
      grid.style.setProperty("--ac-cd", `${du}px`);
    };
    let fits = false;
    for (const step of AC_DP_SIZES) { size(step); if ((fits = !over())) break; }
    if (!fits) {
      grid.classList.add("t-ac-grid--compact");
      for (const step of AC_DP_COMPACT) { size(step); if ((fits = !over())) break; }
    }
    if (!fits) console.warn("accountability: department too full for one screen");
  }

  types.accountability = {
    // Fetches the chart and waits for the fonts so the fit rules measure real
    // text. A failed fetch or an unknown department rejects, and the player
    // skips the slide with a console warning.
    async load(slide) {
      const data = await acFetch(slide.url || AC_URL);
      const view = slide.view || "overview";
      let model;
      if (view === "overview") {
        model = { view };
      } else if (view === "department") {
        const list = [{ name: "Leadership", leadership: true }, ...data.departments];
        const index = list.findIndex((d) => d && d.name === slide.department);
        if (index < 0) throw new Error(`accountability: department "${slide.department}" not found`);
        model = { view, index, count: list.length, dept: list[index], leadership: index === 0 };
      } else {
        throw new Error(`accountability: unknown view "${view}"`);
      }
      if (document.fonts && document.fonts.load) {
        await Promise.all([
          document.fonts.load(`800 110px "Barlow Condensed"`),
          document.fonts.load(`700 28px "Barlow Condensed"`),
          document.fonts.load(`700 27px "Barlow"`),
          document.fonts.load(`600 26px "Barlow"`),
          document.fonts.load(`500 23px "Barlow"`)
        ]).catch(() => null); // no fonts (offline): show the slide anyway
      }
      return Object.assign(model, { data });
    },

    render(slide, model) {
      const anim = sequencer();
      const root = slideRoot("navy t-slide--acct", slide, "beat");
      const badge = logoBadge("right", "navy");
      const logo = badge.querySelector("img");
      logo.width = 1600; // the logo's real size, so it has its width before it loads
      logo.height = 635;
      const overview = model.view === "overview";
      const parts = overview ? acOverview(root, model.data, anim) : acDepartment(root, model.data, model, anim);
      add(root, badge);

      // Measured once in the hidden 1920x1080 box, like the value slide.
      const probe = h("div", "t-measure");
      probe.appendChild(root);
      document.body.appendChild(probe);
      if (overview) acFitOverview(root, parts, logo);
      else acFitDepartment(root, parts, logo);
      probe.remove();
      root.remove();
      return starLast(root, anim);
    }
  };

})();
