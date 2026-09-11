---
name: GeoMeta World
description: Vietnamese GeoGuessr meta curriculum, staged as a variety-show telop caption field.
colors:
  telop-yellow: "#ffd400"
  outline-red: "#e62e2d"
  hype-pink: "#ff3d8b"
  cue-blue: "#1f5bff"
  correct-green: "#19b34a"
  trivia-purple: "#7b3cff"
  stage-pink: "#d81b6a"
  stage-green: "#0b7a33"
  mutter-gray: "#77736b"
  stage-ground: "#fbf7ee"
  paper: "#ffffff"
  ink: "#141414"
  ink-soft: "#4a4640"
  mute: "#6b655b"
  hair: "#e4dccb"
  wash: "#f3ecdc"
  chip-sand: "#f0e9d9"
  me-row: "#fff8d6"
  mark-green-tint: "#c9f2d6"
  mark-green-ink: "#075c24"
  mark-red-tint: "#ffe0df"
  mark-red-ink: "#b3181a"
  rare-tint: "#ffe1ee"
  rare-ink: "#b3004b"
  level-1: "#7ee2a0"
  level-3: "#8fb2ff"
  level-4: "#ff9cc5"
  level-5: "#b99bff"
typography:
  display:
    fontFamily: "'Dela Gothic One', 'Be Vietnam Pro', system-ui, sans-serif"
    fontSize: "clamp(46px, 6.4vw, 92px)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "0"
  headline:
    fontFamily: "'Dela Gothic One', 'Be Vietnam Pro', system-ui, sans-serif"
    fontSize: "clamp(38px, 4.4vw, 64px)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "0"
  title:
    fontFamily: "'Dela Gothic One', 'Be Vietnam Pro', system-ui, sans-serif"
    fontSize: "clamp(28px, 2.9vw, 46px)"
    fontWeight: 400
    lineHeight: 1.22
    letterSpacing: "0"
  numeral:
    fontFamily: "'Dela Gothic One', 'Be Vietnam Pro', system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
  subhead:
    fontFamily: "'Dela Gothic One', 'Be Vietnam Pro', system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  clue:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 800
    lineHeight: 1.25
  caption:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  key: "5px"
  sm: "12px"
  md: "14px"
  option: "16px"
  lg: "18px"
  xl: "22px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "22px"
  xl: "28px"
  column-gap: "clamp(20px, 3vw, 40px)"
  gutter: "clamp(16px, 3vw, 40px)"
  page-max: "1320px"
components:
  button-default:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.telop-yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-big:
    backgroundColor: "{colors.telop-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "60px"
  button-pink:
    backgroundColor: "{colors.hype-pink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "60px"
  button-green:
    backgroundColor: "{colors.correct-green}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "58px"
  button-icon:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    width: "48px"
    height: "48px"
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.telop-yellow}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  pill:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "38px"
  pill-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.telop-yellow}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "38px"
  chip:
    backgroundColor: "{colors.chip-sand}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-unique:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.telop-yellow}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-rare:
    backgroundColor: "{colors.rare-tint}"
    textColor: "{colors.rare-ink}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  badge-due:
    backgroundColor: "{colors.hype-pink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 6px"
    height: "22px"
  quiz-option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.option}"
    padding: "10px 16px"
    height: "64px"
  quiz-option-correct:
    backgroundColor: "{colors.correct-green}"
    textColor: "{colors.paper}"
    rounded: "{rounded.option}"
  quiz-option-wrong:
    backgroundColor: "{colors.outline-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.option}"
  lesson-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "58px"
  lesson-row-next:
    backgroundColor: "{colors.telop-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  search-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "58px"
  stage-panel:
    backgroundColor: "{colors.cue-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xl}"
    padding: "clamp(28px, 4vw, 52px)"
  photo-frame:
    backgroundColor: "#1b1b1b"
    rounded: "{rounded.lg}"
  stamp:
    backgroundColor: "{colors.hype-pink}"
    textColor: "{colors.paper}"
    rounded: "10px"
    padding: "6px 12px"
---

# Design System: GeoMeta World

## Overview

**Creative North Star: "The Telop Field"**

GeoMeta World is dressed as a Japanese variety-show broadcast. The Street View photo is the footage, and the clue lands on it the way a TV caption (telop) lands on a punchline: a fat display word, filled with a loud color, wrapped in a thick outline, dropped onto a solid black shadow, often tilted. Everything around that caption stays calm: warm stage-white ground, black ink rules, short Vietnamese copy. The caption shouts so the rest of the screen does not have to.

The world is sticker-flat and ink-outlined. Controls are fat pills and rounded slabs with 3px black borders and solid, blur-free offset shadows; pressing a button sinks it into its own shadow. Saturated color is reserved for three jobs: the telop fill (which carries the emotion of the moment), the stage panel behind the one big telop, and state (correct, wrong, due, current). Count badges are twelve-point starbursts, the way a game show flashes a score. Halftone dots and speed lines exist only as the backdrop of a stage panel.

Density is low and task-first: one clear next step per screen, photo-led cards, three-to-four highlighted phrases per clue. The build refuses the pastel lesson-path-of-circles default and the wall-of-text reference page.

**Key Characteristics:**
- One tilted, shouting telop per screen; its fill color names the feeling.
- 3px ink outlines on every interactive or framing element; quiet list items use a 2px hair line until touched.
- Hard ink offset shadows (4px panels, 3px controls), never blurred.
- Warm off-white ground (never pure white) with pure-white paper surfaces on top.
- Dela Gothic One for telops, numerals and tiny section heads; Be Vietnam Pro for everything a learner reads.
- Starburst counters, rotated stamps and speed-line stages as the only ornaments.

## Colors

A warm paper-and-ink base with six broadcast-saturated caption colors, each bound to one meaning.

### Primary
- **Telop Yellow** (`telop-yellow`): the house color. Fill of the decisive telop (today's job, a unique clue, results, empty states), the primary button, the "next lesson" row, the active-tab text on ink, the text-selection wash and the yellow highlight mark. If a screen has one yellow thing that is a button, it is the thing to press.
- **Outline Red** (`outline-red`): the stroke around yellow telops, the wrong-answer option fill, streak flames and the input caret. Red never fills a telop.

### Secondary
- **Hype Pink** (`hype-pink`): rare-clue telops (white outline), the "Kiểm tra" quiz button, the due-count badge, the current segment of the lesson progress bar, the "CHỈ NƯỚC NÀY CÓ!" photo stamp and the default stage fill.
- **Cue Blue** (`cue-blue`): common-clue telops (white outline), the default stage panel on the home screen and welcome dialog, and the keyboard focus ring.

### Tertiary
- **Correct Green** (`correct-green`): the "CHUẨN!" verdict telop, the correct quiz option, the "Thuộc rồi" review button and completed-lesson check marks.
- **Trivia Purple** (`trivia-purple`): the "ĐỐ BẠN!" general-knowledge quiz telop and the done state of quiz segments in the progress bar.
- **Stage Pink** (`stage-pink`) and **Stage Green** (`stage-green`): deeper versions of pink and green used only as stage-panel fills, so white copy on the stage stays readable.
- **Mutter Gray** (`mutter-gray`): fill of the "TRƯỢT RỒI!" telop. A miss is a shrug, not an alarm.
- **Level ramp** (`level-1` mint, Telop Yellow for level 2, `level-3` periwinkle, `level-4` bubblegum, `level-5` lilac): the five level-number tiles and their progress bars. Pastel on purpose, since they sit next to black text inside ink squares.

### Neutral
- **Stage Ground** (`stage-ground`): the page background everywhere, including the sticky top bar. Warm, never pure white.
- **Paper** (`paper`): every card, control and panel surface that sits on the ground.
- **Ink** (`ink`): text, every outline, every shadow, the active tab and "on" pill fill, the scrollbar thumb.
- **Ink Soft** (`ink-soft`) and **Mute** (`mute`): secondary copy, chip text, meta lines, counts.
- **Hair** (`hair`): 2px borders on quiet list items, dividers, unfilled progress bars.
- **Wash** (`wash`) and **Chip Sand** (`chip-sand`): hover wash on tabs and pills; default chip fill.
- **Me Row** (`me-row`): the learner's own row on the leaderboard.

### Named Rules
**The Emotion Fill Rule.** A telop's fill color is chosen by what the moment means, not by decoration: yellow with red outline = decisive clue or the one job to do; pink = rare clue; blue = common clue; green = correct; gray = missed; purple = trivia. Every non-yellow fill takes a white outline.

**The Ink Holds Everything Rule.** Saturated fills (yellow, pink, blue, green, red) appear only inside a 3px ink border or as a telop wrapped in its ink underlay. A saturated shape without ink around it does not exist in this world.

**The Three Marks Rule.** Clue text has exactly three highlight marks, mapped from the content syntax: `**…**` = yellow half-height underlay, bold (look for this); `++…++` = green tint with dark-green text, extra bold (decisive); `!!…!!` = red tint with dark-red text, extra bold (trap or exception). No other inline color in running text.

## Typography

**Display Font:** Dela Gothic One (with Be Vietnam Pro, system-ui fallback)
**Body Font:** Be Vietnam Pro, weights 400 to 800 (with system-ui, Segoe UI fallback)

**Character:** A squat, heavy broadcast face that reads as a shout when outlined, against a clear Vietnamese-first grotesque that stays quiet and legible at 13 to 19px. Both are loaded from Google Fonts at runtime by a script that assembles the URL without two consecutive slashes.

### Hierarchy
- **Display** (Dela Gothic One 400, clamp(46px, 6.4vw, 92px), 1.12): the day's-job telop on the home stage. Result and empty-state telops go larger (up to clamp(56px, 8vw, 120px)); the welcome telop sits at clamp(48px, 7vw, 84px).
- **Headline** (Dela Gothic One 400, clamp(38px, 4.4vw, 64px), 1.12): screen-level telops: quiz question ("NƯỚC NÀO?"), verdicts, leaderboard ("BẢNG VÀNG!"), country name.
- **Title** (Dela Gothic One 400, clamp(28px, 2.9vw, 46px), 1.22): the card caption telop. Sized by clue strength: unique = full size, rare = 0.86em (`sz-m`), common = 0.76em (`sz-s`), with thinner outlines at the smaller sizes.
- **Numeral** (Dela Gothic One 400, 30px, 1): starburst counts, level tiles (22px), rank numbers (19px), leaderboard totals (clamp(18px, 2vw, 24px)). Always tabular.
- **Subhead** (Dela Gothic One 400, 17 to 19px): small in-panel headings ("5 cấp độ", "Nhận ra thế nào?", about-dialog column titles). No outline.
- **Body** (Be Vietnam Pro 400, 16px, 1.55): default; 15px under 640px.
- **Clue** (Be Vietnam Pro 400, 18px, 1.6, max 60ch): the explanation beside a card photo. Quiz text blocks run 19px.
- **Label** (Be Vietnam Pro 800, 16px): buttons (19px on big buttons), tabs, lesson titles, option labels.
- **Caption** (Be Vietnam Pro 700, 13px): chips, burst labels, meta rows, counts.

### Named Rules
**The Telop Face Rule.** Dela Gothic One is for telops, numerals and headings of 19px or smaller. It never sets running text, buttons, chips or form input.

**The Unbreakable Hyphen Rule.** Telop text is always built through the `telop()` helper, which swaps every `-` for a non-breaking hyphen (U+2011) so terms like "low-cam" never split across caption lines, and which writes the identical string into `data-t` for the outline layers. A telop whose `data-t` differs from its visible text renders a ghost.

## Layout

The app is one centered column, max 1320px, with fluid gutters (clamp(16px, 3vw, 40px)) and 80px of bottom breathing room. A sticky 3px-ink-ruled top bar carries the small wordmark telop at left, a single pill-shaped tab track in the middle, and the info and name chips at right.

Main screens are asymmetric two-column grids that give the image or stage the larger share: home stage 1.55fr against a 300px-minimum side rail; card photo 1.45fr against the clue column; quiz photo 1.3fr against options; country map 1.2fr against profile facts. Column gaps are clamp(20px, 3vw, 40px). Text-only cards and questions collapse to a single centered column (760px for cards, 820px for questions). Lists use auto-fill grids: lessons 260px min, countries 210px, card minis 230px, with 10 to 14px gaps.

Every lesson or review screen opens with the same header strip: round back button, truncated title, step counter, and a full-width segmented progress bar (8px segments: ink = done, pink = current, lavender = quiz ahead, purple = quiz done). Every stepper screen closes with a nav row above a hair divider: "Trước" left, arrow-key hint centered, the forward button right.

Responsive behavior: at **980px** every two-column grid stacks and the home stage drops its 380px minimum height. At **640px** the tabs wrap to a full-width second row with equal-width tabs, the wordmark shrinks to 21px, starbursts shrink to 78px, quiz options, review ratings and confusion rows go single column, the about-dialog columns stack with a hair rule between, and the keyboard hint disappears.

### Named Rules
**The One Shout Rule.** Each screen has exactly one tilted telop (rotated -3deg), and it is the thing the learner should read first. Secondary telops on the same screen (a level title, a country name) stay upright and smaller. Only event telops (today's job, a verdict, a result, an empty state) play the snap entrance.

**The Image Leads Rule.** When a card or question has a photo, the photo takes the wide column and the caption overlaps its bottom edge by about 0.62em; the text column never outweighs the image.

## Elevation & Depth

Depth is printed, not lit. Surfaces are flat fills on the warm ground; the only depth is a solid ink block offset down and to the right, like a sticker sitting a few millimeters above paper. No blur, no spread, no colored shadow. The telop uses the same device on its letters: a thick ink stroke shifted (0.07em, 0.08em) under the colored outline. Modal scrims (55% ink) and the photo lightbox (92% ink) are the only translucent layers.

### Shadow Vocabulary
- **Panel drop** (`box-shadow: 4px 4px 0 #141414`): stage panels, photos, map frames, question text boxes, the about dialog.
- **Control drop** (`box-shadow: 3px 3px 0 #141414`): buttons, options, counters, the level panel, the search field, the next-lesson row, stickers, stamps, selected thumbnails, the learner's leaderboard row.
- **Lift** (`box-shadow: 5px 5px 0 #141414` with `translate(-1px, -1px)`): hover on buttons and quiz options.
- **Press** (`box-shadow: 0 0 0 #141414` with `translate(3px, 3px)`): active state on buttons; the control lands on its own shadow.
- **Starburst drop** (`filter: drop-shadow(3px 3px 0 #141414)`): the same control drop applied to the star polygon's silhouette.

### Named Rules
**The Hard Shadow Rule.** Every shadow is a solid ink offset with zero blur: 4px for frames, 3px for controls, 5px on hover, 0 on press. A blurred or tinted shadow breaks the print illusion.

**The Ink Promotion Rule.** Quiet items (lesson rows, country tiles, card minis, confusion rows, leaderboard rows) rest with a 2px hair border and no shadow. Hover promotes the border to ink. The current or personal item (next lesson, the learner's own rank, the selected thumbnail) gets the full 3px ink border plus the control drop.

## Shapes

Two silhouettes carry the world: the **pill** (999px) for everything you press or type into (buttons, tabs, the tab track, pills, chips, the search field, the name field, the name chip, stickers, the toast), and the **rounded slab** for everything that holds content, with radius growing with size: 12px for lesson rows, level tiles and country tiles; 14px for counters, the level panel and card minis; 16px for quiz options; 18px for photos, maps and question boxes; 22px for stage panels and dialogs. Circles are reserved for the info button, lesson status marks, rank numbers and the photo zoom button. Keyboard keys get a 5px outline box. The starburst is a 12-point star (outer radius 50, inner 38 on a 100-unit box) with round-joined 3px ink stroke. Stamps are 10px-radius slabs rotated -6deg.

Border weight is structural: 3px ink = interactive or framing, 2px ink = small controls inside a panel (pills, step pills, option key boxes), 2px hair = resting list items and dividers.

## Components

### Telop (signature)
The caption itself. A Dela Gothic One span, fill set by tone class, drawn in three stacked layers from the same `data-t` text: an ink stroke 0.26em wide shifted (0.07em, 0.08em) at the back, a colored stroke 0.15em wide (red for yellow, white for every other fill) in the middle, the fill on top. At `sz-m`/`sz-s` the strokes thin to 0.17em and 0.09em and line-height opens to 1.22. Word spacing is 0.22em so outlined words do not fuse. Tilted telops rotate -3deg and reserve extra bottom margin so the thick outline does not collide with the line below. Event telops play **snap** once on entry: 0.42s on the expo-out curve from scale 1.35 and -6deg rotation at zero opacity to rest, fully opaque by 60%; `prefers-reduced-motion: reduce` removes it. On a card with a photo, the caption telop overlaps the photo's bottom edge; without a photo it heads the clue column.

### Stage Panel (signature)
The backdrop for the one big telop: a 22px-radius slab with 3px ink border and panel drop, filled with a stage color (blue by default on home, pink when reviews pile up, green on completion or all-clear, purple on a weak result), overlaid with a 14px halftone dot grid at 28% white and a conic speed-line burst at 9% white centered at 72%/60%. Copy on the stage is white; the primary action is a big yellow pill; an alternative action is a white underlined text button.

### Starburst Counter (signature)
A 96px twelve-point star (78px on mobile) with the count in Dela Gothic One 30px and a 13px caption below. Tones: red star with yellow number for the streak, pink with white for due cards, yellow with ink for lessons done, muted sand with soft-ink number when the value is zero.

### Buttons
- **Shape:** full pill (999px), 3px ink border, control drop, minimum 48px tall (60px `big`, 58px in the review rating row).
- **Primary:** Telop Yellow fill, ink label, Be Vietnam Pro 800 16px (19px big), 22px side padding (32px big). One primary per screen region.
- **Default:** paper fill, ink label. **Pink** (the move-to-quiz action) and **Green** (the "Thuộc rồi" rating) use white labels.
- **Hover / Active:** lift to the 5px drop with a 1px up-left shift; press sinks 3px onto a 0 shadow; 0.12s on the expo-out curve. Disabled drops to 35% opacity and stops moving.
- **Icon:** 48px circle-pill, paper, for back navigation. **Ghost:** borderless, shadowless, 6% ink wash on hover.
- **Keyboard hints** ride inside buttons as a 5px-radius outlined key at 55% opacity.

### Chips and Pills
- **Chips** (non-interactive metadata): pill, chip-sand fill, soft-ink 13px/700 text, 3px 10px padding, optional 14px icon or flag. **Unique** inverts to ink with yellow text; **rare** is rare-tint with rare-ink text.
- **Pills** (filters and segment toggles): 38px pill with 2px ink border on paper; **on** state is ink fill with yellow text; hover on an off pill takes the wash.
- **Steps** (the "look in this order" list): pills with a 2px ink border and a 22px ink circle holding a yellow counter number.

### Cards / Containers
- **Card layout:** photo frame (18px radius, 3px ink, panel drop, near-black #1b1b1b letterbox, image max 68vh, contained) with an optional rotated pink stamp at top-left and a translucent round zoom button at bottom-right; thumbnails (84x56, 9px radius) and hair-outlined link pills beneath.
- **Containers on the ground:** paper fill; 2px hair border at rest or 3px ink with control drop when primary (level panel, counters, question box).
- **Internal padding:** 12 to 18px for rows, 22 to 24px for question boxes, clamp(24px, 4vw, 44px) for dialogs, clamp(28px, 4vw, 52px) for the home stage.

### Quiz Options
64px-min slabs, 16px radius, 3px ink, control drop, 17px/800 label with a 26px outlined number key and an optional flag. Hover lifts like a button. After answering: correct = green fill with white text and a check in the key; the wrong pick = red fill with white text and a cross; every other option dims to 45%; the grid locks. The verdict telop replaces the question telop in the same slot.

### Inputs / Fields
- **Style:** pill, 3px ink border on paper, 58px tall (60px in the welcome dialog), 18 to 19px semibold text, placeholder in a light warm gray at 500 weight. Search carries a leading 20px icon and a control drop.
- **Focus:** the inner input drops its outline; the global focus ring is a 3px Cue Blue outline offset 3px with 6px radius. The caret is Outline Red.

### Navigation
A single pill track (3px ink, paper, 5px inner padding) holding four 40px pill tabs in Be Vietnam Pro 800. Resting tabs are transparent and take the wash on hover; the active tab is an ink pill with yellow text. The review tab carries a pink due badge (22px, 2px ink ring), hidden when empty. At 640px the track becomes a full-width second row of equal tabs at 14px.

### Level Running Order
A paper panel with ink border and control drop, titled in the subhead face, listing five rows: a 44px level tile (12px radius, 3px ink, level-ramp fill, Dela Gothic numeral), the level name with a 6px progress bar in the level color, and a done/total count. The selected level row inverts to ink with white text.

### Highlight Marks
See The Three Marks Rule. The yellow mark is a hard-edged underlay filling the lower 55% of the line (linear-gradient transparent 45%, yellow 45%), never a full block; green and red marks are full tint blocks with 3px radius and 0.12em side padding.

### Named Rules
**The One Curve Rule.** All motion uses `cubic-bezier(.16, 1, .3, 1)` (expo-out). Controls answer in 0.12s; the telop snap is the only entrance animation (0.42s, once, removed under reduced motion). Nothing loops.

## Do's and Don'ts

### Do:
- **Do** build every caption through `telop(text, tone + size + tilt)` so the U+2011 hyphen swap and the `data-t` outline layers stay in sync; hand-written telops in `Index.html` must repeat their text in `data-t` exactly.
- **Do** pick the telop tone by meaning (yellow decisive or job, pink rare, blue common, green correct, gray missed, purple trivia) and give every non-yellow fill a white outline.
- **Do** keep exactly one tilted telop per screen and reserve `snap` for event telops.
- **Do** wrap every saturated fill in a 3px ink border, and use the 4px or 3px solid ink drop for depth.
- **Do** put halftone dots and speed lines only on a stage panel behind its telop.
- **Do** use Be Vietnam Pro for anything the learner reads for meaning, and Dela Gothic One only for telops, numerals and headings of 19px or less.
- **Do** show flags as flagcdn images, never flag emoji (Windows has no flag glyphs).
- **Do** build any URL string in `Script.html` as `'https:' + SL2 + host` (and inside `Index.html` scripts as `'/' + '/'`): Google's HTML service strips everything after two consecutive slashes on a line, including inside strings, and the page goes blank without an error. Run `node check.cjs` before pushing.

### Don't:
- **Don't** place two tilted or snapping telops on one screen, or use a telop as a decorative label or kicker above other text.
- **Don't** blur, spread or tint a shadow; depth is a solid ink offset or nothing.
- **Don't** set body copy, buttons, chips or inputs in Dela Gothic One.
- **Don't** add a fourth highlight color to clue text; the marks are yellow (look), green (decisive), red (trap).
- **Don't** use pure white as the page ground; white is for surfaces sitting on the warm ground.
- **Don't** use gradients anywhere except the stage backdrop and the yellow mark underlay.
- **Don't** fill a telop with red; red is the outline of yellow and the color of a wrong option.

## Dark Mode (added 2026-09-11)

A second token set on `:root[data-theme="dark"]` (Style.html). The comic grammar stays: 3px outlines and hard offset shadows are pure black `#000`; surfaces separate from the ground by value, not by line.

| Token | Light | Dark |
|---|---|---|
| `--ground` | #fbf7ee | #131317 (warm charcoal, never pure black) |
| `--paper` | #ffffff | #212128 |
| `--text` (body text; split from `--ink`, which is now lines/shadows only) | #141414 | #f2ede3 |
| `--ink-2` / `--mute` | #4a4640 / #6b655b | #cdc6b8 / #a0988b |
| `--hair` | #e4dccb | #34343d |
| `--soft` / `--hover` / `--hover-2` | #f0e9d9 / #f3ecdc / #faf5e8 | #2d2d35 / #2b2b33 / #26262d |
| Stage fields `--s-blue/-pink/-green/-purple` | #1f5bff / #d81b6a / #0b7a33 / #7b3cff | #1946c4 / #b3175a / #0a6a2c / #5f2fd0 (dimmed to cut glare) |
| Highlight marks `--hly/--hlg/--hlr` (bg / fg) | yellow underline-fill / #c9f2d6·#075c24 / #ffe0df·#b3181a | rgba(255,212,0,.16)·#ffe066 / #12371f·#86efac / #3f1617·#ff9b9b |

Rules:
- Anything painted yellow (primary buttons, the next lesson row, starburst numbers, level chips, podium circles) keeps dark text `#141414` in both themes.
- Telop recipe is unchanged in dark: the black offset layer still reads on dark stages.
- Theme choice: no stored choice = follow the OS (`prefers-color-scheme`, applied in `<head>` before paint, so no white flash); the top-bar sun/moon button stores an explicit `light`/`dark` in `localStorage.geometa_theme`.
