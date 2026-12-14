# Draft Room

Two-player live auctions with fictional credits only. GitHub Pages hosts the website; Firebase Realtime Database synchronizes the room. No peer-to-peer networking.

## Firebase setup

Enable Anonymous sign-in in Authentication. Create Realtime Database in locked mode, then publish the complete rules in `firebase-rules.json` using the Realtime Database Rules tab. The public web configuration in `docs/network.js` points to the configured project. Do not use open test-mode rules. Keep the free Spark plan; no paid services needed. Publish GitHub Pages from main /docs. Both players refresh and create a new room. The host tab must stay open; rooms expire after six hours and are removed on host disconnect. Guests cannot edit game state directly, but the host controls the engine, and built-in ratings are visible in source. This is a friendly trust-based game. No real money, prizes or purchases. The original Node version remains available with npm start.

## Expanded categories and rematches

The Pages edition includes 25 built-in categories: the original six, 18 additional music categories (seven decades and eleven genres), and Marvel multiverse battle (84 screen incarnations). Music scores are subjective editorial estimates, not chart data. Marvel uses a seeded, browser-based, non-graphic fictional simulation with broad ability matchups, power, durability, strategy and teamwork; it displays eliminations, MVP and survivors. It does not call an AI service or claim canonical outcomes. The host can change the built-in category in the lobby or after finishing, preserving the room code, both players, and series standings. Each new draft resets both budgets and draws a fresh deck. Custom categories remain available when initially creating a room. Existing Firebase rules remain unchanged. Refresh both devices before starting a new room after deploying an update.

## Multiplayer update
Publish the full firebase-rules.json in Realtime Database Rules. Existing V3 rules are retained; new rooms use V5. Host selects 2–12 players, 1–10 picks each, 1–1000 fictional credits. Completed drafts exclude previously used items in the same room/category. Exhausted pools require a different category or a new room. Ratings are subjective, with approximate generated scores for expanded pools. No live sports data.

## v7: replay and recovery

Automatic pool recycling uses every remaining unseen item before the next shuffled cycle; no duplicates within a draft. Reconnect by refreshing the same tab (host deck stays in session storage; anonymous auth persists for the tab). Rooms expire after six hours and are deleted when the host explicitly leaves. Closing the host tab or clearing browser data can make recovery impossible. Images are optional free Wikimedia Commons reference photos (artist portraits for music), with source/license links; not every item has a matching image. Draft awards and spending statistics do not alter judging. No database rule changes are required beyond the v6 rules.

## v9: optional category finales

Host selects Standard or Specialized before each draft; Marvel always uses the fictional battle. Sports simulations use seeded event loops and subjective ratings, position balance where metadata is available, seeded tournament byes, and per-match score/stat reports. Collection contests use weighted scores and neutral fallback estimates. F1 and golf generate lap/hole results and team standings. No AI API or new Firebase rules are required. Results are illustrative, not official sports statistics.

No-upsets policy: tournament winners and final placements are fixed by role-adjusted roster ratings, with deterministic roster-based tiebreaks. Seeded match events vary the score only. F1 and golf totals are fixed by skill; segment variations preserve totals. Collection judging is deterministic. Marvel v10 is the exception: the winner is determined by the fictional arena contest, not by the initial strength ranking. Equal collection/race scores are ties. No extra Firebase configuration.

## v10: dynamic Marvel finale

Seeded, automatic alliances, temporary agreements, rivalry events, teammate shields, rotating fantasy arenas, ability modifiers and fatigue influence the fictional energy-counter contest. Alliances dissolve when their shared opponent is eliminated, when their duration expires or when a team breaks away. No player can control the finale. Initial team strength is informational, not a predetermined ranking. Sports and collection finales remain unchanged. No new Firebase rules or paid services.

## v11: recognizable pools and suspenseful finales

Curated all 35 built-in pools around mainstream hits, famous players, popular films and games, distinct vacation/property concepts, and explicit Marvel movie/TV versions. Smaller pools intentionally prioritize familiarity; the host may need to reduce picks or switch to a larger category. Every auction has an original visual item card, with free Wikimedia reference photos when available (artist/performer or location references are labeled; actual screen stills and album art are not guaranteed). Marvel, sports tournaments, F1 and golf now use synchronized host-controlled chapter reveals; the result and updated series score are withheld from the public game state until the final reveal. No new Firebase rules or API keys.

## v12: character-specific Marvel chronicle

Every current screen-version Marvel character has a dedicated fantasy profile (106 entries), a power scale, narrative visual cue, and resilience description. Character roles affect the simulated result, and alliance/rescue/rivalry events are tied to the actual contest. Scene changes and alliances are limited to reduce repeated filler. The last decisive scene appears before the champion headline. Battle chapters show character reference visuals; free-licensed Wikimedia cosplay is preferred when matched, otherwise labeled performer photos or original visual cards appear. No AI API or new Firebase rules.


## v13: cross-category reference images

Roster and finale thumbnails independently load their image, including for guests or reconnected browsers that never loaded an earlier auction. The image-reference index provides external, source-linked movie/TV character references for all 106 Marvel entries and additional curated references across the other categories. Missing references fall back to category-aware Wikipedia thumbnail lookups, then clearly labeled, individually colored initial cards if external images are unavailable. Image failures are retried after a short cooldown. Reference images are fetched from their original external hosts, not copied into this repository; availability may change. Imaginary property images are illustrative. Final scores and draft logic are unchanged. No new Firebase rules or API keys.

## v14: cinematic Marvel chronicle

The Marvel finale now resolves complete encounters instead of narrating a random energy-tick log. All 106 screen incarnations have authored attack and defense moves; frequently used high-tier powers have alternate moves. Seeded scene selection considers screen-version power, tactical matchups, past confrontations and combined strength. Lower-tier fighters cannot eliminate stronger-tier opponents alone; meaningful team combinations and cross-team pacts can defeat a larger threat. The act-based reveal displays only completed encounters, explicit elimination/assist credits, survivor lists, and the final showdown before the winner. Final results include MVP, strongest entering the battle, draft steal and full elimination ledger. Existing in-progress v13 finale state remains readable; no Firebase or paid API changes.

## Version 15 — new draft pools, CPU opponents, catalogue redesign

Nine distinct new categories: anime, DC, Star Wars, dream cars, television, luxury resorts, Pokémon, food and theme parks (634 entries). These use the existing hidden-rating leaderboard, not a cross-franchise combat simulation. All ratings are subjective and the new pools use curated quality/popularity bands with explicit power-axis adjustments for selected character matchups. New image types use article thumbnails, and Pokémon uses PokéAPI artwork when available; external images can fail and are labeled honestly.

Total players includes the host and all CPU seats. Set CPU opponents to total players minus one for solo play, or reserve human seats for friends. CPU opponents are labeled, run only on the host, use visible item identity and budget (not hidden scores), and move through the same serialized auction action pipeline as humans. CPU actions resume on host reload. Existing rooms without CPU fields are compatible. No Firebase rules or paid API changes. Keep the host tab active.

The design replaces the neutral gradient/card layout with a paper catalogue visual system, typographic lot numbers, split auction layout, and prominent bid controls. The original Marvel engine and other specialized finales are unchanged. Regression checks: `node tests/test-cpu.cjs` and `node tests/marvel-story.cjs`.

## Version 16 — scenic trips, broader imagery and CPU pacing

- A separate scenic destinations / vacation experiences category with 75 specific places and sights.
- Direct item-specific image references across travel, music, sports, entertainment and other built-in pools; exact Pokémon artwork IDs. The image loader caches successful sources, tries alternatives and lookup fallbacks, and identifies an unavailable external source rather than substituting an unrelated image. External hosts can change or deny image access; no paid image service is required.
- CPU players now vary opening bids, sometimes pass and occasionally raise by more than one credit. Their responses are paced by randomized thinking delays.
- The private HTML catalog is distributed separately from the public site, with image previews and source links; it does not connect to the game database.


## Version 31 — ending screen cleanup

- **Change Beta — Replay:** a single bottom-of-results Play again button returns all players to the same lobby, preserving seats, settings, series, and unused-item history. A completed tournament can return to the lobby, but a new tournament must be initiated before starting again.
- **Change Charlie — Awards reveal:** movies and all music categories with specialized finales retain the criteria introduction, then show one curated screen with up to four criterion awards. Each has one genuine winner, distinct picks where possible, and no numeric ratings or owners; team scores remain concealed until the champion reveal. Other specialized finales and final scoring are unchanged.
- **Change Delta — Feedback invitation:** prominently styled callout following the unchanged final standings, with the existing rating feedback flow inside.
- **Change Echo — Verification cleanup:** removed the deck-verification section from the results UI, retaining internal deck commitment and recovery mechanics.
- **Change Foxtrot — Live lobby settings:** valid changes automatically save and synchronize on selection or field commit (typing finishes on blur/Enter). Invalid edits remain in the form with an explanation; the start button is disabled until the configuration is valid. No Save settings button. Existing custom categories can be replayed without re-entering the catalog.

## Release 33 — strategy, enhanced finales, category browser, hosting and room chat

- CPU decisions use public recognition, profile/role compatibility, prior auction prices, budgets and bounded rivalries; hidden rating columns and future pick identities are not used.
- Basic tactical choice is automatic for Marvel and specialized superpower finales. The optional **Enhanced finales** checkbox adds staged private tactical choices, named combination effects, cinematic presentation and deciding-factor recaps. Other categories use the presentation/recap where supported. Revealed encounters are immutable.
- Category selection now has grouped searchable cards with unused-pool counts. Final standings and rating feedback remain unchanged.
- **Firebase setup required once:** publish the complete updated `firebase-rules.json` into Realtime Database Rules. It preserves previous room and feedback rules, adds consensual host handoff on the existing room path and a separate room-members-only chat path. Existing games work without the new rules; only chat and transfer require them.
- Transfer hosting between drafts in the lobby. The recipient accepts, the old host remains a player, the room/series/seat identities remain, and the new host reseals the draft. The outgoing host must stay connected until the transfer completes; reload recovery uses session storage.
- Chat is limited to accepted room players, plain text (240 characters), a 1.5-second sending interval, and 20 rolling messages per sender; every client displays at most 80 recent messages. Local sender hiding, no direct messages, links, public discovery, or feedback collection. Expired rooms are inaccessible; normal host closure attempts chat deletion. Messages may still remain in Firebase after an abandoned room expires, so avoid sharing personal information.

### Release 38 — Light / dark appearance

The header's Light / Dark switch retains the paper auction-catalogue layout and adds a warm charcoal alternative. The preference defaults to light and is saved only in the player's browser (when local storage is available). Switching does not rerender the game, change room settings, touch the committed deck, or require any Firebase changes. Run `node tests/test-theme.cjs` for the theme-specific regression checks.

### Release 39 — Expanded small pools

All 23 built-in pools previously below 60 entries now have 80: 894 additional picks, appended after the existing entries. Pools already at 60 or higher were not expanded. New Alpha rows use separate editorial assessments and bounded category scales; prior Alpha and original scores are retained. New power picks have defined roles, elements and action text for the existing combat engine. WNBA additions have position metadata. Reference context includes official ATP/WTA, Formula 1, WNBA and PGA career records, existing music research, and public reference articles; scores remain subjective game judgments rather than measured student preferences. Fictional properties, setups and powers have explicitly labeled original concept illustrations. New verified reference images are delivered from same-origin category packs when available; two remaining references use direct external images with the existing lookup/fallback rather than being represented as exact photos.

### Release 40 — Independent immersive and cinematic finale options

Both switches are off by default. The previous **Enhanced finales** setting is still understood for existing room snapshots; the next lobby presents two independent settings. Standard ratings, auction decks, scoring data, Firebase permissions, and already-revealed encounters are unchanged.

- **Immersive finale** is available for Marvel, Superpowers, Pokémon, anime, DC and Star Wars combat. It models bounded momentum, terrain fit, accumulated exertion and defensive wear, ability-specific counter-adaptation, ability combinations, leadership (the lead formation slot is the captain), and conditional orders. Marvel can group independent fights into parallel waves, and highlights actual signature abilities, earlier encounters and last stands. The power and character engines retain their existing phase/bracket mechanics. Only applicable combat mechanics are modeled; no new cooldowns or arbitrary ability-use caps. A personal secondary objective appears only on each player's screen and is evaluated after the result; it is derived locally from the public commitment and seat, not cryptographically secret and never changes the champion. Non-combat competitions retain their original judging.
- **Cinematic presentation** changes presentation only: adaptive Marvel chapter boundaries and emphasis, detailed causal explanations, compact minor encounters, a revealed-events-only timeline, subtle reduced-motion-aware transitions and withheld race/judging standings. It does not change the modeled winner or combat sequence. Available for specialized finales independently of Immersive. Existing light/dark layouts and final standings are preserved.
- Conditional orders use the existing bounded guest action envelope; no new Firebase rules or services. Tests cover both switches independently and together, multiplayer guest order submission, immutable checkpoints, concealed final standings and unchanged cinematic outcomes.

### Release 41 — Landing page Layout 2

The original v40 light/dark landing design is preserved as **Layout 1** on the `layout-1` branch (commit `35e05f99dae14f590290a6e8330a03b05dae0dd8`). Layout 2 is a landing-only print-catalogue refinement: center masthead metadata, stacked perforated vouchers, tighter hero spacing, square ledger fields, four native number inputs with accessible minus/plus controls, an arrowed category index, stamp checkboxes and a parchment House Rules card. The existing palette and typography, all form names/values/limits, native validation, room creation/joining, theme preference, lobby and game screens remain intact.

To restore Layout 1 without reverting any gameplay updates, change `data-landing-layout="2"` in `docs/index.html` to `data-landing-layout="1"`. The original markup is rendered and the landing-only styles and stepper enhancement are disabled. There is no additional player-facing toggle.

### Blind Rankings (GitHub Pages)

The separate **Blind rankings** navigation tab opens `docs/blind-ranking.html`.
Choose the curated all-time music or movie pool and 3–20 items (default 10).
Only one item is drawn at a time with browser cryptographic randomness; the next
draw is made after a rank is locked, not from a precomputed deck. Local storage
saves the current round and category-specific seen history. History resets
only on actual pool exhaustion, and items never repeat within a round.
The game is single-player, has no Firebase connection, and cannot affect auction rooms.

Blind rankings uses independent per-title assessments, not Change Alpha or
auction scores. The overall score judges placement fit against a smooth quality progression
calibrated to the mean and spread of the items drawn. Each item contributes at most once, with
generous tolerance for comparable choices; no sorted reference order or
pairwise penalties are calculated. A consistently backwards overall trend
can incur a further deduction, gated by substantial base placement loss. Results show the submitted list plus brief
feedback for its top, middle and bottom. No scores are visible before the
round ends. See [method and evidence](feedback/blind-ranking-method.md).

Recognition pool curation prioritizes enduring mainstream hits and recognizable
movies over breadth, informed by Spotify's all-time listening data, Official
Charts' legacy streaming recap, and broad box-office recognition. See:
- https://newsroom.spotify.com/2026-04-23/spotify-20-data-listening-trends/
- https://www.officialcharts.com/chart-news/the-top-300-most-streamed-songs-from-the-70s-80s-and-90s-revealed/
- https://www.boxofficemojo.com/chart/top_lifetime_gross/?area=XWW

Run `node tests/test-blind-ranking.cjs` for the standalone engine regression suite.

### Public launch preparation (v47)

The free GitHub Pages site includes voluntary Patreon support links, About and
Privacy pages, canonical URLs, social metadata and a branded share preview,
favicon, and a sitemap at `/draft-room/sitemap.xml`. Result-sharing buttons
share only built-in category and placement (or completion for tied auctions)
or solo category/count/score, plus a fixed public game URL. Private room codes,
player names and custom category labels are deliberately excluded. Sharing is
on demand, with native sharing and clipboard/manual fallback.

Search Console ownership verification and sitemap submission are manual.
Analytics is not enabled: it requires an owner-controlled service/token and
a privacy review before integration. Do not send room codes, chat messages,
player names, item histories, or other private room information to analytics.
The existing room database, game engines, images, and Firebase rules are
unchanged. Before broad promotion, review permissions for third-party game
imagery: a source/credit or rights-holder notice does not establish a license.

Run `node tests/test-launch.cjs` to check public links and sharing.
