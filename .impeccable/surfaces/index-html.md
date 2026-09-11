---
version: 1
slug: "index-html"
primary_target: "Index.html"
related_targets: ["Style.html","Script.html"]
---

# Surface: GeoMeta World web app (Index.html + Style.html + Script.html)

Mode: Operate. Audience: small Vietnamese internal group, newcomers + experienced players, desktop first, a few minutes a day. Job: continue today's lesson, pass the quiz, clear due review cards; look up a country fast. Content and server API are fixed (see PRODUCT.md). Street View step stays hidden without a Maps key.

## Direction contract

THESIS: The clue is the punchline. Every screen lands exactly ONE telop, a fat outlined caption sized to how decisive the clue is, over or beside a real Street View photo. Refuses the category default of a pastel lesson path of round nodes and white cards, and refuses wall-of-text reference pages.

OWN-WORLD: Warm stage-white ground (#fbf7ee) with black ink (#141414); telop fills by emotion: surprise yellow #ffd400 with red #e62e2d outline = the decisive clue, pink #ff3d8b = excitement / level-up, blue #1f5bff = navigation/secondary, green #19b34a = correct, gray #8a8a8a = mutter/aside. Dela Gothic One for telops only, Be Vietnam Pro for everything else. Components carry 3px black outlines and a hard 4px offset shadow, no blur; starburst badges for counts; halftone dots and speed lines only as backdrop behind the one telop. Content highlights map straight in: **yellow** clue, ++green++ decisive, !!red!! trap.

STORY: The learner opens the app, sees one shouting telop telling them today's job (e.g. "HỌC TIẾP!" or "12 THẺ CHỜ ÔN!"), presses it, flips through photo-led cards where the key clue pops as a caption, answers a quiz where right/wrong lands as a telop ("CHUẨN!" / "TRƯỢT RỒI!"), and leaves in minutes knowing tomorrow's step.

FIRST VIEWPORT: Desktop home: left 60% a stage panel with halftone/speed-line backdrop and the day's telop at ~96px, one primary yellow button under it; right 40% a compact stack: streak/due starburst counters, then the 5 levels as a vertical "running order" (level number chip + title + progress bar). Top bar: wordmark telop small, three tabs (Lộ trình · Ôn tập · Tra cứu), name chip. Lesson screen: photo 16:9 at ~65% width, clue title as telop overlapping its lower edge, 1–3 short lines beside; arrow keys to step.

FORM: Variety-show telop caption field (catalog challenger, bolder re-roll round 1, user-chosen); seed key 040209e7.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
