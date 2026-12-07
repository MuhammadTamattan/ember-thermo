import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

import { DRAFT_CONFIG } from '../src/config.js';
import { stepGame, tryActivateNode } from '../src/engine.js';
import { createGameState } from '../src/state.js';
import { getNodeDeltaT, pumpBellows } from '../src/thermopile.js';

const NO_INPUT = {
  moveX: 0,
  moveY: 0,
  interactPressed: false,
  dashPressed: false,
  clickedTarget: null,
};

test('Level 1 has 2-node thermopile and no active dying charcoal drafts', () => {
  const state = createGameState(1, 'playing');
  assert.equal(state.nodes.length, 2);
  assert.equal(state.doors.length, 2);
  assert.equal(state.draftEmitters.length, 0);
  assert.equal(state.drafts.length, 0);
});

test('Levels 2, 3, and 4 have multi-node thermopiles and active dying charcoal drafts', () => {
  const s2 = createGameState(2, 'playing');
  assert.equal(s2.nodes.length, 4);
  assert.equal(s2.doors.length, 2);
  assert.ok(s2.draftEmitters.length >= 2);
  assert.ok(s2.drafts.length >= 2);

  const s3 = createGameState(3, 'playing');
  assert.equal(s3.nodes.length, 4);
  assert.equal(s3.bellows.length, 2);
  assert.equal(s3.doors.length, 3);
  assert.ok(s3.draftEmitters.length >= 3);
  assert.ok(s3.drafts.length >= 2);

  const s4 = createGameState(4, 'playing');
  assert.equal(s4.nodes.length, 6);
  assert.equal(s4.conveyors.length, 5);
  assert.equal(s4.doors.length, 3);
  assert.ok(s4.draftEmitters.length >= 4);
  assert.ok(s4.drafts.length >= 3);
});

test('Cooling embers lose heat over time and bellows stoking restores heat', () => {
  const state = createGameState(1, 'playing');
  const initialHeat = state.embers[0].heat;
  for (let i = 0; i < 100; i++) {
    stepGame(state, NO_INPUT, 0.05);
  }
  assert.ok(state.embers[0].heat < initialHeat - 2);

  state.embers[0].heat = 50;
  const res = pumpBellows(state, state.bellows[0]);
  assert.equal(res.stoked, true);
  assert.ok(state.embers[0].heat > 50);
});

test('Thermopile activation harvests heat gradient and every 3rd activation reverses adjacent conveyors', () => {
  const state = createGameState(2, 'playing');
  const c1Initial = state.conveyors.find((c) => c.id === 'C1').dir;
  const c4Initial = state.conveyors.find((c) => c.id === 'C4').dir;
  const c3Initial = state.conveyors.find((c) => c.id === 'C3').dir; // NOT adjacent to N1

  const n1 = state.nodes.find((n) => n.id === 'N1');
  const deltaT = getNodeDeltaT(state, n1);
  assert.ok(deltaT > 50);

  // Activation 1
  const r1 = tryActivateNode(state, n1);
  assert.equal(r1.activated, true);
  assert.equal(r1.isReversalPulse, false);
  assert.equal(state.activationCount, 1);
  assert.ok(state.player.capacitor > 0);

  // Activation 2
  n1.cooldownTimer = 0;
  const r2 = tryActivateNode(state, n1);
  assert.equal(r2.activated, true);
  assert.equal(r2.isReversalPulse, false);
  assert.equal(state.activationCount, 2);
  assert.equal(state.conveyors.find((c) => c.id === 'C1').dir, c1Initial);

  // Activation 3 -> reverses C1 & C4 (adjacent to N1), leaves C3 untouched
  n1.cooldownTimer = 0;
  const r3 = tryActivateNode(state, n1);
  assert.equal(r3.activated, true);
  assert.equal(r3.isReversalPulse, true);
  assert.equal(state.activationCount, 3);
  assert.equal(state.reversalsTriggered, 1);
  assert.equal(state.conveyors.find((c) => c.id === 'C1').dir, -c1Initial);
  assert.equal(state.conveyors.find((c) => c.id === 'C4').dir, -c4Initial);
  assert.equal(state.conveyors.find((c) => c.id === 'C3').dir, c3Initial);
});

test('Conveyor advection moves player and wall collisions prevent overlap', () => {
  const state = createGameState(1, 'playing');
  const conv = state.conveyors[0];
  state.player.x = conv.x + 40;
  state.player.y = conv.y + conv.h / 2;

  const startX = state.player.x;
  stepGame(state, NO_INPUT, 0.05);
  assert.ok(state.player.x > startX);

  // Push player against central anvil block W1
  const wall = state.walls[0];
  state.player.x = wall.x - 5;
  state.player.y = wall.y + wall.h / 2;
  stepGame(state, { ...NO_INPUT, moveX: 1 }, 0.05);
  assert.ok(state.player.x <= wall.x - state.player.radius + 0.01);
});

test('Dying charcoal draft collision damages Core Warmth and triggers lose at 0 warmth', () => {
  const state = createGameState(2, 'playing');
  const draft = state.drafts[0];
  state.player.x = draft.x;
  state.player.y = draft.y;
  state.player.warmth = DRAFT_CONFIG.warmthDamage;

  stepGame(state, NO_INPUT, 0.02);
  assert.equal(state.player.warmth, 0);
  assert.equal(state.screen, 'lose');
  assert.match(state.loseReason, /charcoal drafts/i);
});

test('Powering all auxiliary doors and entering Exit Door wins Levels 1-3 and completes game on Level 4', () => {
  for (const lvl of [1, 2, 3, 4]) {
    const state = createGameState(lvl, 'playing');
    for (const door of state.doors) {
      if (!door.isExit) {
        door.power = door.requiredPower;
        door.unlocked = true;
      } else {
        door.power = door.requiredPower - 5;
        state.player.capacitor = 20;
        state.player.x = door.x;
        state.player.y = door.y;
      }
    }

    for (let i = 0; i < 10 && state.screen === 'playing'; i++) {
      stepGame(state, NO_INPUT, 0.05);
    }

    assert.equal(state.screen, lvl < 4 ? 'level_win' : 'game_win');
  }
});

test('Embers cooling completely before doors are powered triggers lose state', () => {
  const state = createGameState(1, 'playing');
  for (const e of state.embers) {
    e.heat = 0.2;
  }
  state.player.capacitor = 0;
  stepGame(state, NO_INPUT, 0.05);
  assert.equal(state.screen, 'lose');
  assert.match(state.loseReason, /cooled cold/i);
});

test('Standalone bundle enters Level 1 via both Enter Room I button click and Enter key', async () => {
  const bundleCode = await fs.readFile(
    new URL('../dist/ember-thermopile.js', import.meta.url),
    'utf8'
  );

  const elements = new Map();
  const makeEl = (id) => {
    const listeners = {};
    const classes = new Set();
    return {
      id,
      textContent: '',
      innerHTML: '',
      children: [],
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        contains: (c) => classes.has(c),
      },
      appendChild(child) {
        this.children.push(child);
      },
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      removeEventListener() {},
      dispatch(type, evt = {}) {
        for (const fn of listeners[type] || []) fn(evt);
      },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 600 }),
      getContext: () => new Proxy({}, { get: () => () => ({ addColorStop: () => {} }) }),
      blur() {},
    };
  };

  for (const id of [
    'game-canvas',
    'overlay',
    'overlay-kicker',
    'overlay-title',
    'overlay-desc',
    'overlay-stats',
    'btn-primary',
    'btn-secondary',
    'btn-lvl1',
    'btn-lvl2',
    'btn-lvl3',
    'btn-lvl4',
    'btn-restart',
    'btn-mute',
  ]) {
    elements.set(id, makeEl(id));
  }

  const windowListeners = {};
  const sandbox = {
    HTMLElement: class {},
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    Math,
    Set,
    Map,
    Infinity,
    document: {
      activeElement: null,
      getElementById: (id) => elements.get(id),
      createElement: () => makeEl('pill'),
    },
    window: {
      addEventListener(type, fn) {
        windowListeners[type] = windowListeners[type] || [];
        windowListeners[type].push(fn);
      },
      removeEventListener() {},
    },
  };

  vm.runInNewContext(bundleCode, sandbox);
  assert.equal(sandbox.window.__EMBER_STATE__.screen, 'title');
  assert.equal(elements.get('overlay').classList.contains('hidden'), false);

  // Click "Enter Room I"
  elements.get('btn-primary').dispatch('click');
  assert.equal(sandbox.window.__EMBER_STATE__.screen, 'playing');
  assert.equal(sandbox.window.__EMBER_STATE__.levelNumber, 1);
  assert.equal(elements.get('overlay').classList.contains('hidden'), true);

  // Reset to title and press Enter key
  sandbox.window.__EMBER_STATE__.screen = 'title';
  let prevented = false;
  for (const fn of windowListeners.keydown || []) {
    fn({
      code: 'Enter',
      repeat: false,
      preventDefault() {
        prevented = true;
      },
    });
  }
  assert.equal(prevented, true);
  assert.equal(sandbox.window.__EMBER_STATE__.screen, 'playing');
});
