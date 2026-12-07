import { ForgeAudio } from './audio.js';
import { stepGame } from './engine.js';
import { renderHud } from './hud.js';
import { InputController } from './input.js';
import { renderScene } from './renderer.js';
import { createGameState } from './state.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const overlayStats = document.getElementById('overlay-stats');
const btnPrimary = document.getElementById('btn-primary');
const btnSecondary = document.getElementById('btn-secondary');

const btnLvl1 = document.getElementById('btn-lvl1');
const btnLvl2 = document.getElementById('btn-lvl2');
const btnRestart = document.getElementById('btn-restart');
const btnMute = document.getElementById('btn-mute');

const audio = new ForgeAudio();
let state = createGameState(1, 'title');
let lastOverlayKey = '';

function syncOverlay() {
  const key = `${state.screen}:${state.levelNumber}:${state.loseReason}`;
  if (key === lastOverlayKey) return;
  lastOverlayKey = key;

  overlayStats.innerHTML = '';

  if (state.screen === 'playing') {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');

  if (state.screen === 'title') {
    overlayKicker.textContent = 'G1675 · CINDER-HEARTH ADVENTURE';
    overlayTitle.textContent = 'Ember Thermopile';
    overlayDesc.textContent =
      'Harvest heat gradients across cinder-hearth thermopiles to power auxiliary doors from cooling embers. Every 3rd activation reverses adjacent conveyor directions. Avoid dying charcoal drafts!';
    addStatPill('Room I: 2-Node Thermopile (No Drafts)');
    addStatPill('Room II: Multi-Node + Charcoal Drafts');
    btnPrimary.textContent = 'Enter Room I [Enter]';
    btnSecondary.textContent = 'Jump to Room II';
  } else if (state.screen === 'level_win') {
    overlayKicker.textContent = 'ROOM I CLEARED';
    overlayTitle.textContent = 'Auxiliary Doors Powered!';
    overlayDesc.textContent =
      'You mastered the twin-node thermopile and conveyor reversal. Room II introduces a 4-node circuit and active dying charcoal drafts.';
    addStatPill(`Time: ${state.elapsed.toFixed(1)}s`);
    addStatPill(`Activations: ${state.activationCount}`);
    addStatPill(`Reversals: ${state.reversalsTriggered}`);
    addStatPill(`Harvested: ${state.totalHarvested}⚡`);
    btnPrimary.textContent = 'Enter Room II [Enter]';
    btnSecondary.textContent = 'Replay Room I';
  } else if (state.screen === 'game_win') {
    overlayKicker.textContent = 'FORGE MASTERED';
    overlayTitle.textContent = 'All Bellows Rooms Powered!';
    overlayDesc.textContent =
      'Both blacksmith bellows rooms are stabilized and all auxiliary doors are open despite the dying charcoal drafts.';
    addStatPill(`Time: ${state.elapsed.toFixed(1)}s`);
    addStatPill(`Warmth Left: ${Math.round(state.player.warmth)}%`);
    addStatPill(`Reversals: ${state.reversalsTriggered}`);
    addStatPill(`Harvested: ${state.totalHarvested}⚡`);
    btnPrimary.textContent = 'Play Room I Again [Enter]';
    btnSecondary.textContent = 'Replay Room II';
  } else if (state.screen === 'lose') {
    overlayKicker.textContent = `ROOM ${state.levelNumber} FAILED`;
    overlayTitle.textContent = 'The Forge Went Cold';
    overlayDesc.textContent =
      state.loseReason || 'Your thermal reserves failed before the auxiliary doors opened.';
    addStatPill(`Time: ${state.elapsed.toFixed(1)}s`);
    addStatPill(`Doors: ${state.doors.filter((d) => d.unlocked).length}/${state.doors.length}`);
    addStatPill(`Activations: ${state.activationCount}`);
    btnPrimary.textContent = 'Instant Restart [R]';
    btnSecondary.textContent = 'Return to Room I';
  }
}

function addStatPill(text) {
  const el = document.createElement('span');
  el.className = 'stat-pill';
  el.textContent = text;
  overlayStats.appendChild(el);
}

function startLevel(levelNumber, screen = 'playing') {
  state = createGameState(levelNumber, screen);
  input.clearTransient();
  lastOverlayKey = '';
  syncOverlay();
  window.__EMBER_STATE__ = state;
}

function handleShortcut(action) {
  audio.unlock();
  if (action === 'unlockAudio') return;
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  if (action === 'mute') {
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  } else if (action === 'restart') {
    startLevel(state.levelNumber, 'playing');
  } else if (action === 'level1') {
    startLevel(1, 'playing');
  } else if (action === 'level2') {
    startLevel(2, 'playing');
  } else if (action === 'confirm') {
    if (state.screen === 'title') startLevel(1, 'playing');
    else if (state.screen === 'level_win') startLevel(2, 'playing');
    else if (state.screen === 'game_win') startLevel(1, 'playing');
    else if (state.screen === 'lose') startLevel(state.levelNumber, 'playing');
  }
}

const input = new InputController(canvas, handleShortcut);

btnPrimary.addEventListener('click', () => handleShortcut('confirm'));
btnSecondary.addEventListener('click', () => {
  audio.unlock();
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  if (state.screen === 'title') startLevel(2, 'playing');
  else if (state.screen === 'level_win') startLevel(1, 'playing');
  else if (state.screen === 'game_win') startLevel(2, 'playing');
  else startLevel(1, 'playing');
});

btnLvl1.addEventListener('click', () => handleShortcut('level1'));
btnLvl2.addEventListener('click', () => handleShortcut('level2'));
btnRestart.addEventListener('click', () => handleShortcut('restart'));
btnMute.addEventListener('click', () => handleShortcut('mute'));

window.__EMBER_STATE__ = state;
syncOverlay();

let lastTime = performance.now();

function loop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  const frameInput = input.sample(state);
  stepGame(state, frameInput, dt);

  while (state.soundEvents.length > 0) {
    audio.play(state.soundEvents.shift());
  }

  renderScene(ctx, state, input);
  renderHud(ctx, state);
  syncOverlay();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
