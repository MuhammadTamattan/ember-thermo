import { PLAYER_CONFIG } from './config.js';
import { getLevelDefinition } from './levels.js';

/**
 * Create a fresh, deterministic game state for a given screen and level index.
 * @param {number} levelNumber - 1 to 4
 * @param {'title'|'playing'|'paused'|'level_win'|'game_win'|'lose'} screen
 * @returns {object}
 */
export function createGameState(levelNumber = 1, screen = 'playing') {
  const def = getLevelDefinition(levelNumber);

  return {
    screen,
    paused: false,
    levelNumber: def.number,
    levelTitle: def.title,
    levelSubtitle: def.subtitle,
    elapsed: 0,
    loseReason: '',
    activationCount: 0,
    totalHarvested: 0,
    reversalsTriggered: 0,
    lastDeltaT: 0,
    peakDeltaT: 0,
    lastHarvestGain: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    dashCount: 0,
    stokesCount: 0,
    draftHits: 0,
    warningSoundCooldown: 0,
    ambientSpawnTimer: 0,
    bannerMessage: def.startBanner,
    bannerTimer: 3.4,
    screenShake: 0,

    player: {
      x: def.playerStart.x,
      y: def.playerStart.y,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      radius: PLAYER_CONFIG.radius,
      warmth: PLAYER_CONFIG.maxWarmth,
      maxWarmth: PLAYER_CONFIG.maxWarmth,
      capacitor: 0,
      maxCapacitor: PLAYER_CONFIG.maxCapacitor,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      dashTrail: [],
      invulnTimer: 0,
      walkPhase: 0,
      harvestFlash: 0,
      warmingAura: false,
    },

    walls: def.walls.map((w) => ({ ...w })),

    embers: def.embers.map((e) => ({
      ...e,
      heat: e.initialHeat,
      maxHeat: e.maxHeat ?? 100,
      chillIntensity: 0,
    })),

    bellows: def.bellows.map((b) => ({
      ...b,
      cooldownTimer: 0,
      pumpAnim: 0,
    })),

    nodes: def.nodes.map((n) => ({
      ...n,
      temp: n.initialTemp,
      cooldownTimer: 0,
      pulseAnim: 0,
    })),

    conveyors: def.conveyors.map((c) => ({
      ...c,
      dir: c.initialDir,
      scrollOffset: 0,
      reverseFlash: 0,
    })),

    doors: def.doors.map((d) => ({
      ...d,
      power: 0,
      unlocked: false,
      pulseAnim: 0,
    })),

    draftEmitters: def.draftEmitters.map((em) => ({
      ...em,
      timer: em.initialDelay,
      telegraphing: false,
    })),

    drafts: def.initialDrafts.map((dr) => ({ ...dr })),

    particles: [],
    heatArcs: [],
    floatingTexts: [],
    soundEvents: [],
    nearbyTarget: null,
  };
}
