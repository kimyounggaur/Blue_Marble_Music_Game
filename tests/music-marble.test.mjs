import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const htmlPath = new URL("../index.html", import.meta.url);

function readHtml() {
  return fs.readFileSync(htmlPath, "utf8");
}

function extractScript(html, id) {
  const pattern = new RegExp(`<script[^>]*id=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`);
  const match = html.match(pattern);
  assert.ok(match, `Missing script block #${id}`);
  return match[1];
}

function loadGameForTests() {
  const html = readHtml();
  const sandbox = {
    console,
    window: {},
    document: {
      addEventListener() {},
      getElementById() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      querySelector() {
        return null;
      },
      createElement() {
        return {
          className: "",
          dataset: {},
          style: {},
          append() {},
          appendChild() {},
          setAttribute() {},
          addEventListener() {},
          querySelector() {
            return null;
          },
          querySelectorAll() {
            return [];
          },
        };
      },
      body: { dataset: {}, appendChild() {} },
    },
    localStorage: {
      getItem() {
        return null;
      },
      setItem() {},
      removeItem() {},
    },
    setTimeout(fn) {
      fn();
      return 1;
    },
    clearTimeout() {},
  };
  vm.createContext(sandbox);
  vm.runInContext(extractScript(html, "music-marble-engine"), sandbox);
  return sandbox.window.MusicMarble;
}

test("index.html exposes the MusicMarble engine contract", () => {
  const game = loadGameForTests();
  assert.equal(typeof game.createGame, "function");
  assert.equal(typeof game.movePlayer, "function");
  assert.equal(typeof game.applyCard, "function");
  assert.equal(typeof game.answerQuiz, "function");
});

test("board data follows the 32-tile music marble specification", () => {
  const game = loadGameForTests();
  assert.equal(game.BOARD.length, 32);
  assert.deepEqual(Array.from(game.BOARD.filter((tile) => tile.kind === "corner").map((tile) => tile.id)), [0, 8, 16, 24]);
  assert.equal(game.BOARD[9].mark, "𝄋");
  assert.equal(game.BOARD[28].mark, "⊕");
  assert.equal(game.BOARD[30].effect, "dc");
  assert.equal(game.BOARD.filter((tile) => tile.type === "card").length, 4);
});

test("card deck contains 24 learning cards with printed explanations", () => {
  const game = loadGameForTests();
  assert.equal(game.CARDS.length, 24);
  assert.ok(game.CARDS.every((card) => card.lesson && card.lesson.length > 0));
  assert.ok(game.CARDS.some((card) => card.effect.type === "moveTo" && card.effect.target === 9));
  assert.ok(game.CARDS.some((card) => card.effect.type === "salaryBoost"));
});

test("quiz bank has 84 questions across 7 lines and 4 levels", () => {
  const game = loadGameForTests();
  assert.equal(game.QUIZZES.length, 84);
  const keys = new Set(game.QUIZZES.map((quiz) => `${quiz.line}-${quiz.level}`));
  for (const line of ["L1", "L2", "L3", "L4", "L5", "L6", "L7"]) {
    for (const level of [1, 2, 3, 4]) {
      assert.ok(keys.has(`${line}-${level}`), `Missing quizzes for ${line} level ${level}`);
    }
  }
  assert.ok(game.QUIZZES.every((quiz) => quiz.explain && quiz.choices.length === 4));
});

test("movement pays salary when passing start and handles exact start bonus", () => {
  const game = loadGameForTests();
  const state = game.createGame({ playerCount: 2, bots: 1, seed: 7 });
  state.players[0].position = 29;
  state.players[0].cash = 100;

  game.movePlayer(state, 0, 3);
  assert.equal(state.players[0].position, 0);
  assert.equal(state.players[0].cash, 130);

  state.players[0].position = 31;
  game.movePlayer(state, 0, 3);
  assert.equal(state.players[0].position, 2);
  assert.equal(state.players[0].cash, 150);
});

test("D.S., To Coda, D.C., and octave effects move by musical meaning", () => {
  const game = loadGameForTests();
  const state = game.createGame({ playerCount: 2, bots: 1, seed: 9 });
  const ds = game.CARDS.find((card) => card.title.includes("D.S."));
  const coda = game.CARDS.find((card) => card.title.includes("Coda"));
  const dc = game.CARDS.find((card) => card.title.includes("D.C."));
  const octave = game.CARDS.find((card) => card.title.includes("8va"));

  game.applyCard(state, 0, ds);
  assert.equal(state.players[0].position, 9);
  game.applyCard(state, 0, coda);
  assert.equal(state.players[0].position, 28);
  game.applyCard(state, 0, dc);
  assert.equal(state.players[0].position, 0);
  game.applyCard(state, 0, octave);
  assert.equal(state.players[0].position, 8);
});

test("ownership, rent, monopoly, and cadence victory use the economy rules", () => {
  const game = loadGameForTests();
  const state = game.createGame({ playerCount: 2, bots: 1, seed: 11 });
  state.players[0].cash = 200;

  game.purchaseTile(state, 0, 28);
  game.purchaseTile(state, 0, 29);
  game.purchaseTile(state, 0, 31);

  assert.equal(state.winner, 0);
  assert.equal(state.winReason, "완전종지 승리");

  const rentState = game.createGame({ playerCount: 2, bots: 1, seed: 12 });
  game.purchaseTile(rentState, 0, 1);
  game.buildOnTile(rentState, 0, 1, 1, { skipQuiz: true });
  const before = rentState.players[1].cash;
  rentState.players[1].position = 1;
  game.resolveLanding(rentState, 1, { autoPay: true });
  assert.equal(before - rentState.players[1].cash, 9);
});

test("HTML includes expected UI regions for game setup, board, panels, modals, and logs", () => {
  const html = readHtml();
  for (const id of ["setup", "board", "centerPanel", "playersPanel", "tileInspector", "actionPanel", "eventLog", "modal"]) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `Missing #${id}`);
  }
  assert.match(html, /MUSIC MARBLE/);
  assert.match(html, /페르마타 섬/);
  assert.match(html, /황금음표/);
});
