import test from 'node:test';
import assert from 'node:assert/strict';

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

test('Level 2 has multi-node thermopile and active dying charcoal drafts', () => {
  const state = createGameState(2, 'playing');
  assert.equal(state.nodes.length, 4);
  assert.equal(state.doors.length, 2);
  assert.ok(state.draftEmitters.length >= 2);
  assert.ok(state.drafts.length >= 2);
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

test('Powering all auxiliary doors and entering Exit Door wins Level 1 and Level 2', () => {
  for (const lvl of [1, 2]) {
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

    assert.equal(state.screen, lvl === 1 ? 'level_win' : 'game_win');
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
