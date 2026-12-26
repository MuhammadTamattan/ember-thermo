export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;
export const HUD_HEIGHT = 56;
export const WALL_THICKNESS = 36;

export const PLAYFIELD = {
  left: WALL_THICKNESS,
  top: HUD_HEIGHT + WALL_THICKNESS,
  right: CANVAS_WIDTH - WALL_THICKNESS,
  bottom: CANVAS_HEIGHT - WALL_THICKNESS,
};

export const PLAYER_CONFIG = {
  radius: 15,
  speed: 215,
  dashSpeed: 520,
  dashDuration: 0.16,
  dashCooldown: 1.5,
  maxWarmth: 100,
  maxCapacitor: 120,
  interactRange: 64,
  invulnDuration: 0.85,
};

export const THERMOPILE_CONFIG = {
  nodeRadius: 22,
  nodeCooldown: 0.85,
  reversalPeriod: 3,
  minDeltaT: 8,
  harvestScale: 0.54,
  emberHarvestDrain: 7,
  coldWarmup: 7,
  coldRecoveryRate: 8.5,
  bellowsStokeHeat: 28,
  bellowsWarmthRestore: 20,
  bellowsCooldown: 4.5,
};

export const DRAFT_CONFIG = {
  gustSpeedMin: 145,
  gustSpeedMax: 210,
  gustRadius: 22,
  eddyRadius: 24,
  warmthDamage: 24,
  emberChillMultiplier: 2.6,
  knockbackImpulse: 180,
};

export const DOOR_CONFIG = {
  transferRate: 85, // energy per second when standing at door socket
  burstTransfer: 45, // instant transfer on manual E/Click at door
};

export const SCORING_CONFIG = {
  harvestMultiplier: 2,
  highGradientThreshold: 65,
  highGradientBonus: 60,
  comboWindow: 6.5,
  comboStepPoints: 35,
  doorUnlockBonus: 250,
  bellowsStokePoints: 40,
};

export const AURA_CONFIG = {
  hearthWarmRadius: 72,
  hearthMinHeat: 35,
  warmthRegenPerSec: 4.5,
};

export const COLORS = {
  stoneDark: '#171416',
  stoneMid: '#241f22',
  stoneLight: '#352d31',
  floorBase: '#1d191b',
  floorGrid: '#282225',
  ironDark: '#31363d',
  ironRim: '#58616e',
  copper: '#c8733b',
  copperBright: '#f09a52',
  emberHot: '#ff6a1a',
  emberCore: '#ffd166',
  emberDead: '#4b4548',
  coldCyan: '#5ec8e5',
  coldDeep: '#2b6782',
  draftAsh: '#3b4a59',
  draftGlow: '#7cc4d9',
  doorLocked: '#9e3b33',
  doorPowered: '#48c774',
  hudBg: '#120f11',
  hudBorder: '#574238',
  textMain: '#f5ebe0',
  textMuted: '#a8998c',
};
