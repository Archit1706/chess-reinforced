# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Production build
npm start            # Serve production build
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
npm test             # Vitest (tests/), including content verification
npx vitest run tests/playout.test.ts               # One test file
npx vitest run tests/content.test.ts -t "forks"    # One test or lesson, by name

npm run db:generate  # prisma generate (regenerate client after schema changes)
npm run db:push      # Push prisma/schema.prisma to PostgreSQL (no migrations used)
npm run db:seed      # tsx prisma/seed.ts — seeds modules/lessons + imports the bundled puzzle sample
npm run db:studio    # Open Prisma Studio
npm run db:import-puzzles            # Import the bundled 800-puzzle sample
npm run db:import-puzzles -- --file <path.csv|.gz>   # Import a Lichess dump (csv or gz)
zstdcat lichess_db_puzzle.csv.zst | npm run db:import-puzzles -- --stdin   # Full dump
```

First run: Node 22.12+ (the tests need it; the app runs on 18.18+), `npm install`, copy `.env.example` to `.env`, then
`db:push` and `db:seed`. Every variable but `DATABASE_URL` is optional: without the Clerk keys the app runs in guest mode.

The datasource is **PostgreSQL** (Neon / Vercel Postgres) — required because
Vercel's filesystem is ephemeral. `DATABASE_URL` is a `postgresql://` URL (see
`.env.example`). For local work, point it at a local Postgres or a Neon dev
branch, e.g. `DATABASE_URL="postgresql://postgres@localhost:5433/chess"`.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test and build on pushes to `main` and on pull requests.
`tests/content.test.ts` replays every lesson and guide board, study game and bundled puzzle through
chess.js, so run `npm test` after editing content (in `prisma/content/`).

## Architecture

Next.js 15 (React 19) **App Router**, TypeScript, Tailwind. The app is effectively a **client-side
single-player application**: all real state lives in browser-side Zustand stores persisted to `localStorage`. The reading pages
(lessons, guides, study, puzzle sets) are **server components built from content files**, wrapping
client parts for boards and progress; see "Search engines and AI readers". Play, analysis, games,
dashboard and settings are client pages.

### State: Zustand is the runtime source of truth (`store/`)
- **`game-store.ts`** — the chess game. Holds a live `chess.js` `Chess` instance (NOT persisted)
  plus derived flags (`fen`, `turn`, `isCheck`, history, etc.). All mutations go through actions
  that call `lib/chess.ts` helpers and then `set()` the recomputed state. Only board *config*,
  `computerElo`, and `playerColor` are in the persisted slice. The unfinished vs-computer game has its
  own key (`lib/saved-game.ts`), written when the moves change and picked up by `resumeSavedGame()`
  when the play page mounts. `resultRecorded` keeps a finished game from counting twice.
- **`user-store.ts`** — stats, streaks, daily counters. Persists everything to `localStorage`.
  Defaults to a synthetic `'guest'` user. `fetchUser`/`saveProgress` call `/api/user` and
  `/api/user/progress`; a 401 means signed out, and an existing guest keeps their stats. ELO is adjusted by a naive ±10 per game.
- **`ui-store.ts`** — UI preferences, persisted to `chess-ui-storage`: board display
  (`showCoordinates`/`showLegalMoves`/`highlightLastMove`, all default **on** — beginner-friendly),
  `animationSpeed`, sound (`soundEnabled`/`volume`), analysis (`autoAnalyze`/`showEvaluation`/
  `analysisDepth`), and `opponentBanter` (default **on**, drives the play-page banter). Light/dark
  is separate, via `next-themes`.

### Chess logic (`lib/chess.ts`)
Pure functions wrapping `chess.js` (move validation, FEN/PGN, SAN/UCI conversion, eval
formatting, opening detection, and `buildPv` — replay a UCI principal variation into a
numbered SAN line). `chess.js` is the authority for legality — never reimplement rules.
`detectOpening` uses a small hardcoded ECO table, not a real database.

### Stockfish engine (`lib/stockfish.ts`)
Module-level **singleton** engine state (not a React/Zustand concern). `initEngine()` spawns a
Web Worker from `/engine/stockfish-18-lite-single.js#stockfish-18-lite-single.wasm` (same-origin,
no CDN). **Never append `,worker` to that hash**: it puts the loader into helper-thread mode and the
engine silently never answers. The engine files are NOT committed; `scripts/setup-engine.mjs`
(run by `postinstall` and `build`) copies them from `node_modules/stockfish/bin/`.
Searches are serialized through one in-flight slot. Strength is set **per search**:
`getComputerMove(fen, elo, movetime)` is rating-limited, `analyzePosition` is full strength and
takes an optional `maxMs` cap. Stockfish cannot play below `MIN_ENGINE_ELO` (1320), so the play
page uses the local engine for lower levels.
`next.config.js` still sets `Cross-Origin-Embedder-Policy: require-corp` and `COOP: same-origin`
(needed for SAB-based engines and other isolated-context APIs) and enables async WebAssembly in
webpack. In an environment **without** cross-origin isolation (some embedded/preview browsers),
the Stockfish worker fails to init → `isEngineReady()` stays false → every best-move/analysis
path falls back to `getLocalBestMove` (which returns a move but no eval or PV). So "no engine
eval / no principal variation" in such a browser is expected, not a bug — verify engine-dependent
UI on the real deployment (or a locally-isolated dev server), and unit-test the pure logic instead.

`lib/local-engine.ts` is a **pure-JS fallback opponent** that guarantees the computer always
moves. Negamax + alpha-beta with iterative deepening, **quiescence search** (depth-bounded,
fail-soft) at horizon nodes, **MVV-LVA** capture ordering, **killer-move** + **history**
heuristics, and a bounded **transposition table** (mate scores deliberately not cached because
distance-to-mate doesn't transfer between positions). The root loop uses a full window and only
jitters scores for tie-breaking (never alpha cutoffs) — this matters: a fail-hard cutoff
combined with jitter at the root used to make captures and quiet moves coin-flips. Per-call
budget scales with ELO (400ms–1200ms). The play page prefers Stockfish when loaded but falls
back to this engine on a timeout, so the computer always replies.

`lib/analysis.ts` builds on this for **post-game review**: it replays the game, evaluates every
position, and derives per-move centipawn loss, a classification (`classifyMove`), and a
Lichess-style accuracy per side. The engine is normally ELO-limited for *playing*, so analysis
asks `analyzePosition` for a full-strength evaluation, and scores finished positions itself (the
engine returns no line for them). The
scoring math is pure and the engine call is injected via an `evaluate` option, so it's testable
without a worker. The `GameReview` component (in `components/chess/`) drives it from the play page, saved games and two-player games.

**The coach** (`lib/coach/`, `components/coach/`) explains the review in words, with no AI service:
- `facts.ts` reads what is true about a move from the board and the engine's two lines (what it loses, missed wins, forks and pins,
  opening faults). `speak.ts` words it. Keep claims in `facts.ts`, and drop one rather than guess: a line that ends
  mid-exchange is cut back (`settle` in `lib/material.ts`), and nothing is said about losses without an engine line.
- `settings.ts` holds the levels (beginner to advanced) and the single choices on top; `store/coach-store.ts` keeps them on the device.
  `auto` follows the player's rating. `summary.ts` is the whole-game view, `themes.ts` the habits, tips and practice links.
- Pass `playerColor` to `GameReview` so it can say "you"; leave it out for two players on one screen.
- After changing `facts.ts`, read its output on real games with real Stockfish: false claims look fine in unit tests.

### Puzzles — fully wired (DB → API → client)
The puzzle feature is the one end-to-end vertical slice through the backend:
- **`lib/puzzles/`** is the data layer. `lichess.ts` parses the open Lichess dump (CC0) and
  **normalizes** each row to "solver-first" form: the raw FEN is *before* the opponent's setup
  move and `moves[0]` is that setup move, so import applies it (via chess.js) and stores the
  resulting FEN + remaining moves. Everything downstream (DB, API, `PuzzleBoard`) assumes
  solver-first, so don't re-introduce the offset. `repository.ts` holds the Prisma queries
  (deterministic daily via FNV hash of the date, count+offset random with rating/theme filters,
  tolerant attempt logging). `client.ts` wraps the API with a
  bundled `FALLBACK_PUZZLES` set so the page still works if the DB/API is down.
- **`app/api/puzzles/{daily,random,attempt,themes,review}/route.ts`** — Node-runtime, `force-dynamic`
  handlers that delegate to the repository. These are the first real API routes in the app.
- **Spaced repetition**: every attempt updates a `PuzzleReview` (Leitner box + `dueAt`) per
  (user, puzzle) — a miss drops to box 0 (resurfaces in ~10 min), a solve climbs to a longer
  interval. `/api/puzzles/review` serves due puzzles for the current user (signed-in or guest),
  surfaced as the Puzzles page **Review** tab with a due-count badge.
- **`prisma/import-puzzles.ts`** — streaming, fault-tolerant, idempotent importer (batched upserts
  keyed on Lichess PuzzleId; skips malformed rows). Scales from the bundled sample to the full
  multi-million-row dump at flat memory. `prisma/seed.ts` calls it for the bundled sample.
- **`prisma/data/puzzles.sample.csv`** — 800 real Lichess puzzles in the official dump format,
  committed so seeding works offline.

Reading a `.zst` dump directly in Node is unreliable (its skippable-frame/large-window layout
defeats Node's built-in zstd), so the importer's first-class path for the full dump is piping
`zstdcat ... | --stdin`; `--file` handles plain `.csv` and `.gz`.

### Auth & user persistence (Clerk + Postgres)
Authentication is **Clerk**, wired to **degrade gracefully**: a single
`clerkEnabled` flag (presence of `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`) gates the
`ClerkProvider` (`app/layout.tsx`), `clerkMiddleware` (`middleware.ts`), the
navbar auth UI (`components/auth/AuthButtons.tsx`), and `UserSync`. With keys
unset the app runs in anonymous guest mode (localStorage), so it builds and runs
locally before any keys exist.
- **`lib/auth.ts`** — server helpers: `isClerkConfigured`, `getClerkUserId`, and
  `getOrCreateCurrentUser` (lazily provisions a Prisma `User` row keyed on
  `clerkId` from the Clerk profile on first sign-in).
- **`lib/viewer.ts`** — who a request belongs to. Use `getViewerId()` for reads and `ensureViewerId()`
  for writes in every per-user route. Each browser is its own guest: a random HttpOnly cookie, stored
  only as a hash in `User.username` (`guest:<sha256>`), with a row created on the first save. On
  sign-in `lib/user/claim-guest.ts` moves the guest's data into the account in one transaction; add
  any new per-user table there. The old shared `guest` row is unused.
- **`lib/api-write.ts`** — `postJson`, used by `saveJson` and stats saves, makes sure the guest cookie
  exists first, so two saves sent together can't start two guests.
- **`lib/auth-settled.ts`** — `loadJson` and other per-user reads await `authSettled()`, because a returning
  player's session cookie has usually expired when a page opens. Guests never wait.
- **`lib/user/repository.ts`** — maps DB rows to the client `User` DTO (deriving
  `winRate`/`puzzleSuccessRate`) and writes whitelisted stat columns.
- **`app/api/user` (GET)** and **`app/api/user/progress` (POST)** — back the
  `user-store` calls. Signed out, GET returns 401 and sets the guest cookie; progress is saved to the
  guest's row, with `guest: true` so guest stats never overwrite an account. `user-store` auto-saves after each game/puzzle/
  lesson via `saveProgress()`. Puzzle attempts are attributed to the signed-in
  user when available, else the guest.

### Lessons — wired (DB → API → client)
`Module`/`Lesson` content (`prisma/content/lessons.ts`) is rendered from the files and also seeded by `prisma/seed.ts`, which progress rows refer to.
**Lesson slugs are permanent**: progress is stored against the seeded row with that slug, so renaming one loses it. Text
edits need no reseed, but a *new* lesson can't be marked complete until `db:seed` has run on that database.
- **`lib/lessons/repository.ts`** — `getModulesWithProgress`, `getLessonBySlug`, and
  `setLessonCompleted` (upserts a `LessonProgress` row per (user, lesson), joining completion
  state into the module/lesson DTOs).
- **`app/api/lessons` (GET list), `app/api/lessons/[lesson]` (GET detail), and
  `app/api/lessons/[lesson]/complete` (POST)** — scoped to the signed-in user, else the guest.
- **`components/lessons/Markdown.tsx`** — a tiny, dependency-free, XSS-safe renderer (headings,
  unordered + ordered lists, GitHub-style pipe **tables**, **bold**, *italics*, inline code) for the
  lessons' markdown `content`, plus `[text](/path)` links and ` ```quiz ` blocks. It renders to React elements, so it does **not** decode HTML entities
  — never write `&nbsp;`/`&amp;` etc. in lesson content (they show up verbatim); use plain text.
- **`components/lessons/LessonBoard.tsx`** — the boards inside lessons and guides: `AnimatedBoard` (steps through a
  move list, with a comment per move) and `InteractiveBoard` (drag or tap to move). Judge a move against the answers
  accepted *before* it was made: `accepted()` reads the live game.
- **Lesson shape**: watch an example → try it → a different or opposite case → play it out → quiz, then real-game
  positions. Boards are fenced ` ```chess ` blocks, parsed by `lib/lessons/blocks.ts`:
  - `mode: animate` with `moves:`; a comment goes in braces after its move: `Nf3 {Attacks e5.}`.
  - `mode: interactive` with `solution:` (any one of these moves) **or** `line:` (several moves; the board plays the
    replies, and the line ends on the reader's move), plus `goal`, `hint`, `success`.
  - `wrong: SAN | why` explains a tempting mistake; repeat the key for more.
  - `respond: true` makes the board play back, and `target: mate | promote | clear | hold N` says when it is won
    (`lib/lessons/playout.ts`). `choose: true` asks which piece to promote to. Also `flip`, `autoplay`, `caption`.
- **Practice sets**: `prisma/content/lesson-practice.ts` maps a lesson to puzzle themes, and `lib/lessons/practice.ts`
  picks them from the bundled CSV at build time. Exclude a puzzle whose position the lesson already uses.
- `npm test` checks that moves are legal, mates are mates and practice sets exist. It can't tell whether a move is
  *good*: check new positions with Stockfish, because plausible-looking ones are often wrong.
- Pages: `app/lessons/page.tsx` (→ `LessonsIndex`) and
  `app/lessons/[module]/[lesson]/page.tsx` (→ `LessonView`: markdown + a persistent "mark complete" toggle that
  also feeds the streak via `recordLessonCompleted`).

### Famous games
A study mode for annotated games (currently 5: Immortal Game, Game of the Century, Opera
Game, Evergreen Game, Réti–Tartakower). To add more, append to
`prisma/content/famous-games.ts` and its story to `famous-game-notes.ts`; `npm test` validates each PGN.
- **`lib/famous-games/repository.ts`** + **`app/api/famous-games`** (list) and
  **`app/api/famous-games/[id]`** (detail with PGN); the pages read the content files instead.
- **`components/chess/GameViewer.tsx`** — a self-contained PGN replay board (parses with chess.js,
  precomputes per-ply FENs; button/keyboard/click navigation), decoupled from the game store.
- Pages `app/study/page.tsx` (browse) and `app/study/[id]/page.tsx` (replay); reachable via the
  "Study" navbar item.

### Game history / My Games — wired (DB → API → client)
The `GameHistory` model is now fully surfaced:
- **`lib/games/{repository,client,types}.ts`** — `saveGame` (with a per-user cap), `getGames`,
  `getGameById`, `deleteGame`; `deriveOutcome`/`normalizeColor` helpers (color stored as
  `white`/`black`).
- **`app/api/games` (GET list, POST save)** and **`app/api/games/[id]` (GET, DELETE)**.
- The **play page** auto-saves each finished vs-computer game exactly once (guarded ref) with
  opening/result/color/opponent ELO. Pages: `app/games/page.tsx` (list with win/loss/draw badges)
  and `app/games/[id]/page.tsx` (GameViewer replay + on-demand Game Review + **Train Your Mistakes**).
- **`components/chess/MistakeTrainer.tsx`** — turns the analysis of a saved game into "find the
  better move" puzzles from the player's own blunders/mistakes (pure-derived, no DB). Falls back to
  the local engine for the best move when Stockfish never loaded. `GameReview` exposes the analysis
  via an `onAnalyzed` callback.

### Puzzle Rush scores — wired (localStorage + DB)
Best scores persist two ways so they survive reloads and sync across devices:
- **`store/user-store.ts`** keeps a `puzzleRushBest` per mode in localStorage (instant, offline,
  works before any migration).
- **`PuzzleRushScore` model** + **`lib/puzzle-rush/{repository,client}.ts`** + **`app/api/puzzle-rush`**
  (GET best, POST submit) sync server-side. The API degrades gracefully (returns zeros) if the table
  hasn't been pushed yet, so the local best always works. The puzzles page merges local + server best.
- The **daily puzzle** counts toward stats only **once per UTC day** — completion is persisted in
  localStorage (`chess-daily-completed`) so a reload can't re-farm the solved count.

### Dashboard heatmap & achievements
`app/api/dashboard` → `lib/dashboard/repository.ts` aggregates per-user data. The **activity
heatmap** (`components/dashboard/ActivityHeatmap.tsx`, a dependency-free CSS-grid calendar) is
**derived from real logged data** — `PuzzleAttempt`, `GameHistory`, and completed `LessonProgress`
over the last 17 weeks — rather than the `DailyActivity` table (which remains as scaffolding).
Achievements are computed client-side from real `user.stats`.

### Puzzle UX & in-game hints
- **`PuzzleBoard`** reports through its `StatusPlate` ("White to move", "Not that one", "Solved!") and a
  green/red frame around the board, never over the pieces. The winning move stays visible for
  `SOLVE_REVEAL_MS` before `onSolved` fires.
- The **play page** has a **Hint** button: it computes the player's best move (full-strength
  Stockfish when ready, else `getLocalBestMove`) and shows it as a green arrow via `ChessBoard`'s
  `customArrows`; the hint clears on the next move and is disabled when it isn't the player's turn.

### Standalone practice tools, sound & opponent banter (all client-only, no DB)
- **Analysis Board (`app/analysis/page.tsx`)** — a position editor + on-demand engine advisor.
  Keeps its **own** `chess.js` instance (NOT the game store). Local helpers `boardToFen` /
  `fenToBoard` / `tryLoad` back the editor (piece palette place/erase/drag, side-to-move toggle,
  FEN load/copy, presets) and translate chess.js's rejections into plain-language errors. "Best
  move" runs full-strength Stockfish with a per-search time cap and a
  `getLocalBestMove` fallback, shown as an arrow + SAN + eval, plus the engine's **principal
  variation** via `buildPv` ("play move" / "play whole line"). Suggests for whichever side is to
  move; the reader makes replies manually.
- **Coordinates Trainer (`app/coordinates/page.tsx`)** — a 30-second "find the named square" drill
  on a blank board; best score in `localStorage`.
- **Sound (`lib/sound.ts`)** — a dependency-free Web Audio synth (no audio assets); every call is
  gated on `ui-store` `soundEnabled`/`volume`, so callers invoke `playSound(kind)` unconditionally.
  Wired into `game-store` moves and `PuzzleBoard`.
- **Opponent banter (`lib/banter.ts` + `components/chess/OpponentBanter.tsx`)** — the vs-computer
  personality: taunts, praise and coaching lines on the play page, gated by `ui-store.opponentBanter`.
  `deriveBanterEvent` + `banterLine` are **pure and engine-free** — hung-piece/bad-trade detection
  is a material-swing heuristic (an even trade is deliberately NOT flagged). It only speaks on
  notable events (blunder, big capture, check, undo, castle, promotion, game start/end, occasional
  lead nudge), never every move.

### Computer opponents (`lib/opponents/`)
- `cast.ts` is who they are (text, voice, lesson), `style.ts` how they play, `levels.ts` the levels. Opponent and level are
  independent: `opponent` in `game-store` changes only with a new game, the level at any time.
- A move: a favourite opening (`BOOK`), else the move the level would play, which `pickStyled` may swap for one the style likes
  (`TASTE`) that scores about the same. The candidates come from a second, full-strength search: raising MultiPV on the
  rating-limited search makes it play far worse. Below 1320 the local engine adds the same taste to its scores.
- After changing a taste or a book, play a few dozen games against `classic` at the same level: check that the style shows and
  that the score stays near even.
- Saved games keep the opponent in `opponentType` (`computer:<id>`, plain `computer` for the all-rounder), so ids are permanent.
  "Beaten at" in the new-game dialog is worked out from My Games.

### Two players, one device (`/two-player`)
- `lib/two-player/game.ts` holds the whole game as pure functions that take the time as an argument (tested). Don't use
  `game-store` for it: that is the computer game, and its stats and saved game. These games never touch stats or My Games.
- The clock is never stored running: `serialize` saves it stopped, and the page pauses when hidden, so a reload comes
  back paused. Without a clock there is no pause.
- `MoveList` and `MoveStepper` take their moves as props; `MoveHistory` and `GameControls` are the same, bound to the store.

### Offline use
- **`public/sw.js`** (plain JS, registered per build by `components/offline/OfflineSync.tsx`, production only): pages
  network-first, build files kept-copy-first, `/api` never kept. It keeps the basic pages on install and others as they
  are opened. A page is stored only after every build file it names is. New tool page? Add it to `BASIC_PAGES`.
- **`lib/outbox.ts`**: send per-user saves with `saveJson`, not `fetch`/`postJson`. They are written to localStorage first
  and sent when possible, with an `id` and `at` the route must honour (`saveId`, `savedAt` in `lib/input.ts`) so a repeat
  is stored once and dated correctly. An account's entries wait until `sessionKnown`.
- **Stats** aren't queued: `user-store` keeps `unsavedStats`/`syncedStats`, and `fetchUser` adds what was done offline to
  the account's current stats (`lib/user/rebase-stats.ts`) instead of overwriting either side.
- `/offline/bundle.json` holds the lesson list and 400 spare puzzles. Settings downloads all lessons (`OfflineCard`).
- Service workers hide requests from Playwright's `page.route`: use `serviceWorkers: 'block'` when mocking.

### Search engines and AI readers
Every page's text must be in the server HTML, because crawlers and most AI agents don't run JavaScript.
- **Content comes from files, not the DB**: `lib/lessons/catalog.ts`, `lib/famous-games/catalog.ts` and
  `lib/guides.ts` read `prisma/content/`; pages are static (`dynamicParams = false`). The database only
  adds lesson progress, fetched in the browser and merged with `withProgress`.
- **Guides** (`prisma/content/guides.ts` → `/guides/<slug>`): answers to commonly searched questions, in
  lesson Markdown plus `[text](/path)` links, with FAQs. Bump `updated` when you change one.
- **Puzzle sets** (`prisma/content/puzzle-themes.ts` → `/puzzles/<slug>`): picked from the bundled CSV at
  build time by `lib/puzzles/collections.ts`.
- **Metadata**: use `pageMetadata()` (`lib/seo.ts`) on every public page. Next.js replaces `openGraph`
  whole instead of merging, and a canonical in the root layout would mark every page as the home page.
  Every lesson needs an entry in `prisma/content/lesson-seo.ts`. JSON-LD goes through `<JsonLd>`.
- **Text versions**: `lib/text-export.ts` writes boards out as FEN, moves and answers for `<page>.md`
  (rewritten to `app/md`), `/llms.txt` and `/llms-full.txt`.
- **Share images**: `app/og/[section]/[slug]`, drawn at build time. `public/og.png` is for the rest.
- **Icons**: edit the crown in `scripts/build-icons.mjs`, run it, and match `app/icon.svg` and `Logo.tsx`.
- **`middleware.ts` runs on `/api` only.** On pages, Clerk's development keys redirect every visitor
  without a cookie, crawlers included, to clerk.accounts.dev, which keeps the site out of search.
- `tests/seo.test.ts` checks title and description lengths, internal links, sets and text versions.

### Opening trainer (`/openings`, `/openings/<slug>`)
- Lines live in `prisma/content/openings.ts` as SAN with `{notes}`; `lib/openings/lines.ts` replays them at build time.
  Lines of one opening may split only on the opponent's move, so each position has one answer (`npm test` checks).
- `LineDrill` is one pass through a line, `OpeningTrainer` picks lines and phases (learn, then from memory).
- `/openings/practice` (`OpeningPractice`) runs the due lines of all openings. It keeps no queue: the next line is picked from
  the stored progress, where a slip makes a line due at once (level 0), so leaving halfway loses nothing. It is `noindex`
  and not in the sitemap. The home page's Today list counts due lines with `openingsToday`.
- A move off the line is judged by `lib/openings/verdict.ts`: Stockfish scores the position after it and after the line's own
  move, and `judge` turns the difference into fine / weaker / bad, plus what it loses (from the material at the end of the
  engine's line, half-finished exchanges cut off). The engine loads on the first slip, not with the page. Without it the
  drill only says the line has another move. A `fine` move still counts as a slip.
- Progress (`lib/openings/progress.ts`, `store/opening-store.ts`) is kept in localStorage per player. Accounts also sync it
  through `/api/openings`; the latest run of a line wins. Guests never have rows: their lines move to the account's
  local copy at sign-in, so `claimGuest` doesn't handle this table. Until the table is pushed the API answers 503 and
  lines stay `unsent`.
- **Timed drill** (`/openings/timed`, `?opening=<slug>`): `lib/openings/timed.ts` (pure, tested) turns the lines into one card per
  position, from `definedAt` on; `TimedDrill` runs the rounds. It never writes to the progress, since a slip in a hurry isn't
  forgetting. Best scores are kept in localStorage only, per choice of lines and time.
- **Openings check** (`/games/check`, and a card on each saved game): `lib/openings/check-game.ts` (pure, tested) finds the last
  position a game shares with a line of the player's colour, so transpositions are fine. A line counts only once the opening is
  recognisable (`definedAt`, from the opening's `first`), so a Slav isn't reported as a slip in the QGD. Openings the trainer
  doesn't have are never called a slip. `/openings/<slug>?line=<id>` opens a line.
- **Own openings** (`/openings/mine`): `lib/openings/pgn.ts` (pure, tested) reads PGN itself, because chess.js drops variations,
  and makes one line per reply of the opponent. Where the text gives the reader two moves in a position, the first counts and
  the page says so. Line ids are a hash of the moves, so unchanged lines keep their progress when an opening is edited.
  - `lib/openings/own.ts` + `store/own-openings-store.ts` keep them in localStorage per player; `/api/openings/own` syncs accounts
    (table `OwnOpening`, latest `at` wins, deleted ones stay as markers). Like the progress, guests have no rows, and a missing
    table means 503 and `unsent`.
  - Slugs start with `my-`, which no opening of the site may. Get a line's address from `linePath`. Anything that lists lines
    should take `useWithOwnLines` / `useWithOwnIds` (`hooks/useOwnLines.ts`) so that these are included.
- Client files import `lib/openings/types.ts`, never `lines.ts`, which would bundle every opening's text.

### Endgame trainer (`/endgames`, `/endgames/<slug>`)
- Positions live in `prisma/content/endgames.ts`; the reader plays the side to move, and `target` (the lesson boards'
  `mate | promote | clear | hold N`) says when it is done. Check a new position with a tablebase
  (`https://tablebase.lichess.ovh/standard?fen=`) while writing it. The app itself never calls one.
- After each move `lib/endgames/engine.ts` runs one Stockfish search of the new position, which gives both the verdict and
  the board's reply. `lib/endgames/referee.ts` (pure, tested) decides whether the win or draw is still there; its limits were
  measured against a tablebase, so measure again before moving them. Without Stockfish the local engine replies and nothing is judged.
- Progress uses the opening trainer's store, `lib/openings/progress.ts`, `/api/openings` and table, with ids like
  `endgames/<slug>/<position>`. So no opening may have the slug `endgames`, and position ids are permanent.
- `?position=<id>` opens one position. The Today list counts due positions separately from opening lines.

### Visual design
A printed tournament poster: ultramarine flood, marigold `signal` used like a last-move highlight,
square corners, no card shadows.
- **Tokens**: `app/globals.css` (CSS variables, light + dark) and `tailwind.config.ts` (`primary`,
  `flood`, `signal`, `ink`). `primary-600/700` are variables that lift in dark mode. The charts read
  `--primary`/`--border`/`--card` directly, so keep those defined. Green/red/yellow stay reserved for
  correct/wrong/level meaning.
- **Type**: Hepta Slab (`font-display`; every `h1`/`h2` and `CardTitle`), Schibsted Grotesk (body),
  JetBrains Mono (moves).
- **Boards**: colours come only from `lib/board-theme.ts`; spread `boardTheme` onto each `Chessboard`.
- **Landing page** (`app/page.tsx`, `components/landing/`): `HeroBoard` is a playable mate in one (the
  end of the Opera Game; logic in `lib/hero-puzzle.ts`, tested), `Scoresheet` lists features as move
  and reply, `PromotionPath` walks a pawn to promotion on scroll.

- **Today plan** (home page): `lib/today/plan.ts` (pure, tested) builds the list from `/api/today` plus what
  only the browser knows (daily puzzle, unfinished game) via `hooks/useToday.ts`. A new visitor's request
  runs no database query. `/puzzles?tab=review` opens a tab directly.

- **Board pages** (play, puzzles) share `.board-stage` (`app/globals.css`): `.stage-head` (a
  `StatusPlate` saying what is happening), `.stage-board`, `.stage-foot` (controls). It stacks on phones;
  from `lg` the board fills the height left after `--stage-chrome`, so set that to the page's other height.
  `PuzzleBoard` lays itself out this way.

### UI structure
- `app/layout.tsx` wraps pages in `<main id="main-content">`, the target of the "Skip to main content" link (WCAG 2.4.1).
- **Menu and footer links live in `lib/site-links.ts`**; `tests/site-links.test.ts` fails if a page is in neither.
- **`Navbar`** (client) shows the main links and a "More" menu at `lg+`; below that a hamburger lists all of
  them (the labelled bar overflowed in the `md`–`lg` band).
- `hooks/useKeyboardShortcuts.ts` — global board/navigation shortcuts (arrows, F flip, N new, etc.).
  `hooks/useContainerWidth.ts` — feeds `react-chessboard` a live pixel width; wrap the board in a
  `min-w-0` element so it can shrink below its intrinsic size on narrow screens (else it overflows).

## Conventions
- Import with the `@/*` alias rooted at the repo root (e.g. `@/lib/chess`, `@/store/game-store`).
- Keep `chess.js` as the rules authority and the Stockfish singleton outside React state.
- When changing `prisma/schema.prisma`, run `db:generate` then `db:push`.
- **Accessibility**: icon-only buttons and Radix `Switch`/`SelectTrigger` need an `aria-label`
  (they have no visible text). Any UI whose markup depends on `next-themes` (e.g. the Settings
  theme buttons' `variant`) must gate on a `mounted` flag so the first client render matches the
  server — otherwise React logs a hydration mismatch (which can cascade into a noisy dev-only
  "Rendered more hooks" error at the router).
- **Tests**: put pure logic in `lib/` and cover it in `tests/` (Vitest, node environment). Check
  engine-facing UI in a real browser too: a fake worker can't tell you the engine starts.
- **Loading data**: client fetchers return `Loaded<T>` (`lib/load.ts`); pages use `useLoad` and
  `LoadError`, so a failed request is never shown as empty or missing data.
- **Keep `<PageSlot>` around `children` in `app/layout.tsx`**: without it, a page whose `app/error` chunk loads last
  sometimes throws hydration error #418 and redraws itself.
- **Move history**: `historyIndex` has two sentinels (live and start). Use `lib/history-nav.ts`.
- Do **not** run `npm run build` while `npm run dev` is running — the production build overwrites
  the dev server's `.next` and corrupts it; stop dev first, or restart dev afterward.
- The dev-server console buffer accumulates across a tab's whole lifetime (reloads/HMR don't clear
  it); to judge whether an error is current, read it in a **fresh browser tab**.
</content>
</invoke>
