# MyCinema Đêm chiếu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the old Watcho app with the approved "Đêm chiếu" site on live TMDB data.

**Architecture:** Server components read TMDB through one module that returns a common `Film`. Personal data lives in one localStorage store. The player takes its file from `getSource()`, which returns `null`.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript strict, sharp, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-mycinema-dem-chieu-design.md`

## Global Constraints

- Runtime dependencies: next, react, react-dom, sharp only. npm, no `yarn.lock`.
- `TMDB_API_KEY` and `TMDB_ENDPOINT` are read on the server only.
- Language `vi-VN`, English fallback. Image sizes: poster `w342`, episode `w300`, backdrop `w1280`, colour sample `w92`.
- Cache: lists 1 h, details 1 day, search 10 min. TMDB timeout 8 s.
- Default colour `#7a2f3d`; white text at 4.5:1. Store key `mycinema:v1`; item key `movie:123` / `tv:123`.
- No video source in the repo. Footer carries the TMDB notice. Keep `LICENSE`.
- Usable at 360px, 44px targets, visible focus, reduced motion.

## Review Focus

1. Film without poster, backdrop, date or Vietnamese text: the card still shows a title and no "undefined" (Task 1).
2. A show whose next episode has not aired: no "Tập sau", and finishing it counts as seen (Task 1, 2).
3. Hand-edited URL (`?genre=abc&sort=x`, `?s=99&e=0`): defaults or 404, never a crash (Task 1, 5).
4. Corrupt, blocked or imported-garbage localStorage: empty library, site works (Task 2).
5. Typing a search quickly or with spaces only: last query wins, no request for blank (Task 5).

---

### Task 1: Data layer
**Files:** `lib/types.ts`, `lib/normalize.ts`, `lib/genres.ts`, `lib/color.ts`, `lib/tmdb.ts`, project config; tests `tests/normalize.test.ts`, `tests/color.test.ts`.
**Produces:** `Film`, `FilmDetail`, `Episode`; `toFilm(raw, en?, kind?)`, `nextEpisode(seasons, episodes, last, s, e)`, `parseBrowse(params)`, `readable(rgb): string`; `trending()`, `nowPlaying()`, `under100()`, `browse(kind, q)`, `search(q, page)`, `detail(kind, id)`, `season(id, n)`, `filmColor(film)`.
- [x] Failing tests: missing fields, English fallback, unaired next episode, bad params, contrast >= 4.5 for white, yellow and black input
- [x] Implement; `npx vitest run` passes; commit

### Task 2: Personal library
**Files:** `lib/library.ts`, `lib/useLibrary.ts`; test `tests/library.test.ts`.
**Produces:** `parse(text)`, `toggleSaved`, `setProgress`, `finish(lib, snap, next)`, `rate`, `removeItem`; `useLibrary(): { lib, ready, update }`.
- [x] Failing tests: movie/tv with the same id stay apart, film finishes into seen, show moves to next episode, last episode finishes into seen, garbage parses to empty
- [x] Implement; tests pass; commit

### Task 3: Shell, home and lists
**Files:** `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `app/movie/page.tsx`, `app/tv/page.tsx`, `app/api/films/route.ts`, `app/error.tsx`, `app/not-found.tsx`, `next.config.ts` (old-link redirects), `components/*`. Remove `pages/`, `utils/`, `styles/`, old `components/`, `assets/`, old config.
- [x] Port the mock's look; filters in the URL; "Xem thêm"; per-section error with "Thử lại"; missing-key page
- [x] `next build` passes; commit

### Task 4: Detail and player
**Files:** `app/[kind pages]/[id]/page.tsx`, `.../watch/page.tsx`, `lib/source.ts`, `components/Player.tsx`, `components/Trailer.tsx`, `components/Seasons.tsx`.
- [x] `getSource` returns `null`; empty state copy "Phim này chưa có nguồn phát" with controls disabled; shortcuts, resume, next episode, glow
- [x] Commit

### Task 5: Search, My list and browser checks
**Files:** `app/search/page.tsx`, `app/mine/page.tsx`, `e2e/tmdb.mjs` (fake TMDB), `e2e/source.ts`, `e2e/site.spec.ts`, `playwright.config.ts`, `README.md`.
- [x] Browser tests at 1360px and 390px for every flow in the spec, old links, a TMDB failure and no horizontal overflow
- [x] Typecheck, lint, unit, build, browser tests all pass; view screenshots; commit
- [x] One pass against live TMDB once a key is available
