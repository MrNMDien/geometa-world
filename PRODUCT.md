# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A small internal group in Vietnam (a few people) learning GeoGuessr "meta" — the visual clues that reveal which country or region a Street View image is in. The group mixes newcomers who barely know the game with players who already play and want to climb. They mostly study on a desktop computer, a few minutes a day: one short lesson plus the cards that are due for review.

## Product Purpose

GeoMeta World turns all 138 Plonk It country guides into one Vietnamese curriculum that goes from zero to region-guessing. Success = a learner opens it daily, finishes a short lesson, gets quizzed, and over weeks can name the country (then the region) from a Street View scene.

## Positioning

Not a reference wiki: a structured path. Every clue is rewritten in plain Vietnamese with full place names, graded into 5 levels, cross-country comparisons (same topic side by side within a continent), and spaced-repetition review of the cards the learner got wrong.

## Operating Context

- Google Apps Script web app served from script.google.com inside Google's iframe; anonymous access; the learner types a nickname once (stored in the browser) and progress is saved per nickname in a Google Sheet.
- Daily ritual: open app → continue the next lesson (8–12 cards) → quiz (5 questions, ~60% image questions) → result → review due cards (Leitner boxes).
- Lookup: browse/search any country, see its locator map, profile facts, confusable neighbours and all its cards.
- Street View test after each lesson exists in code but is off (the owner cancelled the Maps API key); the UI must work fully without it and switch it on automatically if a key is added later.

## Capabilities and Constraints

- Server API (keep): `getBoot(user)`, `getLesson(id)`, `getCountry(code)`, `saveLessonResult(user, lessonId, result)`, `rateCard(user, cardId, result)`, `getReview(user)`, `getSvTest(lessonId)`, `getMapsScriptUrl()`.
- Content (keep as is): 136 countries/territories + general guides, 5,531 cards, 683 lessons in 5 levels (1 Nhập môn · 2 Nhận diện nước · 3 Mở rộng theo chủ đề · 4 Phân biệt cụm dễ nhầm · 5 Chuyên sâu: đoán vùng). Cards carry title, short text with highlight marks (`**yellow** = look for`, `++green++ = unique/decisive`, `!!red!! = trap/confusable`), topic, uniqueness, region, 0–n Plonk It images (hotlinked, resize endpoint) with Google Maps links.
- Technical: single-page HTML/CSS/JS in `Index.html` + `Style.html` + `Script.html` (included server-side). No build step, no npm libraries at runtime. **Never write two consecutive slashes inside strings/regex in Script.html** (Google strips them → blank page); `node check.cjs` checks this. External images: flagcdn flags, Plonk It images, Google Maps embed iframe for locator maps.
- Vietnamese UI copy throughout; Windows has no flag emoji (use flag images).

## Brand Commitments

Name: GeoMeta World. Language: pure Vietnamese, friendly, short. No other binding brand assets.

## Evidence on Hand

Real content only (content/*.json, built into DATA-*.html). No testimonials, stats or claims to show beyond real counts.

## Product Principles

1. Visual first, few words: the image and the one decisive clue lead; explanations stay short.
2. One obvious next step: the learner always knows what to do today (continue lesson / review due cards).
3. Short daily sessions over long browsing: a lesson must feel finishable in a few minutes.
4. Serve both newcomers and experienced players: a clear guided path, and fast lookup that skips the path.
