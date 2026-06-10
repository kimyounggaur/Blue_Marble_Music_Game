# Music Marble Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-file browser game that turns the provided music-theory board-game specification into a playable Music Marble app.

**Architecture:** `index.html` owns all production code: data tables, pure game engine, UI rendering, modal flows, and CSS. `tests/music-marble.test.mjs` reads that HTML, extracts the engine script, and verifies the board, card deck, quiz bank, movement, economy, victory, and required UI regions.

**Tech Stack:** Plain HTML, CSS, vanilla JavaScript, Node built-in test runner.

---

### Task 1: Contract Tests

**Files:**
- Create: `tests/music-marble.test.mjs`

- [x] **Step 1: Write failing tests**

Create Node tests that expect `index.html` to expose `window.MusicMarble`, the 32-tile board, 24 cards, 84 quizzes, core movement/economy functions, and required UI regions.

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test tests/music-marble.test.mjs`
Expected: fail because `index.html` does not exist yet.

### Task 2: Single HTML Game

**Files:**
- Create: `index.html`

- [ ] **Step 1: Implement data and pure engine**

Add `BOARD`, `CARDS`, `QUIZZES`, `createGame`, `movePlayer`, `applyCard`, `purchaseTile`, `buildOnTile`, `resolveLanding`, and victory checks.

- [ ] **Step 2: Implement UI**

Add setup controls, board grid, central status panel, player panel, tile inspector, action panel, event log, and modal quiz/card flows.

- [ ] **Step 3: Run tests to verify GREEN**

Run: `node --test tests/music-marble.test.mjs`
Expected: all tests pass.

### Task 3: Browser Verification

**Files:**
- Verify: `index.html`

- [ ] **Step 1: Open the local app**

Use a local static server or direct file URL and verify that the board renders nonblank, tiles are readable, controls work, and no console-blocking failure appears.

- [ ] **Step 2: Final verification**

Run the Node test suite again after browser fixes.
