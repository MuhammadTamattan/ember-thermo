(() => {
"use strict";
// --- src/config.js ---
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 600;
const HUD_HEIGHT = 56;
const WALL_THICKNESS = 36;
const PLAYFIELD = {
  left: WALL_THICKNESS,
  top: HUD_HEIGHT + WALL_THICKNESS,
  right: CANVAS_WIDTH - WALL_THICKNESS,
  bottom: CANVAS_HEIGHT - WALL_THICKNESS,
};
const PLAYER_CONFIG = {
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
const THERMOPILE_CONFIG = {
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
const DRAFT_CONFIG = {
  gustSpeedMin: 145,
  gustSpeedMax: 210,
  gustRadius: 22,
  eddyRadius: 24,
  warmthDamage: 24,
  emberChillMultiplier: 2.6,
  knockbackImpulse: 180,
};
const DOOR_CONFIG = {
  transferRate: 85, // energy per second when standing at door socket
  burstTransfer: 45, // instant transfer on manual E/Click at door
};
const COLORS = {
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

// --- src/levels.js ---
const LEVEL_DEFINITIONS = {
  1: {
    number: 1,
    title: 'Room I: Twin-Node Bellows Hearth',
    subtitle: 'Harvest heat gradients across the 2-node thermopile to power both auxiliary doors',
    startBanner: 'Level 1: Harvest the 2-Node Thermopile (E / Click) & power both Auxiliary Doors',
    playerStart: { x: 145, y: 328 },
    walls: [
      // Central anvil divider between upper and lower conveyor lanes
      { id: 'W1', x: 435, y: 292, w: 170, h: 72, label: 'Anvil Block' },
      // Small corner stone buttresses
      { id: 'W2', x: 36, y: 92, w: 54, h: 54, label: 'Forge Buttress' },
      { id: 'W3', x: 36, y: 510, w: 54, h: 54, label: 'Forge Buttress' },
    ],
    embers: [
      {
        id: 'E1',
        label: 'Cinder Hearth',
        x: 240,
        y: 190,
        radius: 26,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 0.72,
      },
    ],
    bellows: [
      {
        id: 'B1',
        label: 'Hearth Bellows',
        x: 150,
        y: 448,
        radius: 24,
        targetEmberIds: ['E1'],
      },
    ],
    nodes: [
      {
        id: 'N1',
        label: 'Hot Anode',
        kind: 'hot',
        x: 315,
        y: 222,
        radius: 22,
        hearthId: 'E1',
        pairedNodeId: 'N2',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C1', 'C2'],
      },
      {
        id: 'N2',
        label: 'Bellows Cathode',
        kind: 'cold',
        x: 315,
        y: 434,
        radius: 22,
        hearthId: null,
        pairedNodeId: 'N1',
        initialTemp: 18,
        baseTemp: 18,
        adjacentConveyorIds: ['C1', 'C2'],
      },
    ],
    conveyors: [
      {
        id: 'C1',
        x: 375,
        y: 198,
        w: 300,
        h: 48,
        axis: 'x',
        initialDir: 1,
        speed: 112,
      },
      {
        id: 'C2',
        x: 375,
        y: 410,
        w: 300,
        h: 48,
        axis: 'x',
        initialDir: -1,
        speed: 112,
      },
    ],
    doors: [
      {
        id: 'D1',
        label: 'Aux Gate A',
        x: 775,
        y: 210,
        radius: 26,
        requiredPower: 55,
        isExit: false,
      },
      {
        id: 'D2',
        label: 'Exit Door',
        x: 850,
        y: 430,
        radius: 28,
        requiredPower: 75,
        isExit: true,
      },
    ],
    // Level 1 explicitly has NO active dying charcoal drafts
    draftEmitters: [],
    initialDrafts: [],
  },
  2: {
    number: 2,
    title: 'Room II: Multi-Node Bellows Crucible',
    subtitle: 'Power twin auxiliary doors across 4 thermopile nodes while dodging dying charcoal drafts',
    startBanner: 'Level 2: Multi-Node Stage — Watch the 3rd-activation conveyor flip & dodge Charcoal Drafts!',
    playerStart: { x: 480, y: 328 },
    walls: [
      { id: 'W1', x: 348, y: 242, w: 42, h: 42, label: 'Iron Pillar NW' },
      { id: 'W2', x: 570, y: 242, w: 42, h: 42, label: 'Iron Pillar NE' },
      { id: 'W3', x: 348, y: 372, w: 42, h: 42, label: 'Iron Pillar SW' },
      { id: 'W4', x: 570, y: 372, w: 42, h: 42, label: 'Iron Pillar SE' },
    ],
    embers: [
      {
        id: 'E1',
        label: 'NW Cinder Hearth',
        x: 138,
        y: 162,
        radius: 25,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 0.96,
      },
      {
        id: 'E2',
        label: 'SE Cinder Hearth',
        x: 822,
        y: 494,
        radius: 25,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 0.96,
      },
    ],
    bellows: [
      {
        id: 'B1',
        label: 'Central Crucible Bellows',
        x: 480,
        y: 328,
        radius: 24,
        targetEmberIds: ['E1', 'E2'],
      },
    ],
    nodes: [
      {
        id: 'N1',
        label: 'NW Anode',
        kind: 'hot',
        x: 214,
        y: 186,
        radius: 22,
        hearthId: 'E1',
        pairedNodeId: 'N2',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C1', 'C4'],
      },
      {
        id: 'N2',
        label: 'NE Cathode',
        kind: 'cold',
        x: 746,
        y: 186,
        radius: 22,
        hearthId: null,
        pairedNodeId: 'N1',
        initialTemp: 16,
        baseTemp: 16,
        adjacentConveyorIds: ['C1', 'C2'],
      },
      {
        id: 'N3',
        label: 'SE Anode',
        kind: 'hot',
        x: 746,
        y: 470,
        radius: 22,
        hearthId: 'E2',
        pairedNodeId: 'N4',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C2', 'C3'],
      },
      {
        id: 'N4',
        label: 'SW Cathode',
        kind: 'cold',
        x: 214,
        y: 470,
        radius: 22,
        hearthId: null,
        pairedNodeId: 'N3',
        initialTemp: 16,
        baseTemp: 16,
        adjacentConveyorIds: ['C3', 'C4'],
      },
    ],
    conveyors: [
      {
        id: 'C1',
        x: 265,
        y: 162,
        w: 430,
        h: 46,
        axis: 'x',
        initialDir: 1,
        speed: 124,
      },
      {
        id: 'C2',
        x: 724,
        y: 230,
        w: 46,
        h: 196,
        axis: 'y',
        initialDir: 1,
        speed: 124,
      },
      {
        id: 'C3',
        x: 265,
        y: 448,
        w: 430,
        h: 46,
        axis: 'x',
        initialDir: -1,
        speed: 124,
      },
      {
        id: 'C4',
        x: 190,
        y: 230,
        w: 46,
        h: 196,
        axis: 'y',
        initialDir: -1,
        speed: 124,
      },
    ],
    doors: [
      {
        id: 'D1',
        label: 'West Aux Door',
        x: 100,
        y: 328,
        radius: 25,
        requiredPower: 95,
        isExit: false,
      },
      {
        id: 'D2',
        label: 'East Exit Door',
        x: 860,
        y: 328,
        radius: 27,
        requiredPower: 115,
        isExit: true,
      },
    ],
    draftEmitters: [
      {
        id: 'EM1',
        x: 480,
        y: 102,
        vx: 0,
        vy: 175,
        period: 4.1,
        telegraphDuration: 1.1,
        initialDelay: 1.8,
        gustLife: 2.65,
      },
      {
        id: 'EM2',
        x: 480,
        y: 554,
        vx: 0,
        vy: -175,
        period: 4.5,
        telegraphDuration: 1.1,
        initialDelay: 3.4,
        gustLife: 2.65,
      },
      {
        id: 'EM3',
        x: 48,
        y: 232,
        vx: 195,
        vy: 0,
        period: 5.2,
        telegraphDuration: 1.15,
        initialDelay: 2.6,
        gustLife: 4.4,
      },
    ],
    initialDrafts: [
      {
        id: 'DR1',
        kind: 'eddy',
        x: 325,
        y: 185,
        vx: 112,
        vy: 0,
        radius: 22,
        minX: 265,
        maxX: 685,
        life: Infinity,
      },
      {
        id: 'DR2',
        kind: 'eddy',
        x: 635,
        y: 471,
        vx: -116,
        vy: 0,
        radius: 22,
        minX: 265,
        maxX: 685,
        life: Infinity,
      },
    ],
  },
  3: {
    number: 3,
    title: 'Room III: Crossflow Anvil Foundry',
    subtitle: 'Balance twin bellows & X-bridged thermopile nodes to unlock 3 auxiliary doors',
    startBanner: 'Level 3: Crossflow Foundry — Power 3 Auxiliary Doors across X-bridged nodes!',
    playerStart: { x: 480, y: 128 },
    walls: [
      { id: 'W1', x: 295, y: 246, w: 72, h: 46, label: 'Anvil NW' },
      { id: 'W2', x: 593, y: 246, w: 72, h: 46, label: 'Anvil NE' },
      { id: 'W3', x: 295, y: 364, w: 72, h: 46, label: 'Anvil SW' },
      { id: 'W4', x: 593, y: 364, w: 72, h: 46, label: 'Anvil SE' },
    ],
    embers: [
      {
        id: 'E1',
        label: 'NW Cinder Hearth',
        x: 135,
        y: 158,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.02,
      },
      {
        id: 'E2',
        label: 'NE Cinder Hearth',
        x: 825,
        y: 158,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.02,
      },
      {
        id: 'E3',
        label: 'South Hearth',
        x: 480,
        y: 520,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.08,
      },
    ],
    bellows: [
      {
        id: 'B1',
        label: 'West Bellows',
        x: 145,
        y: 328,
        radius: 22,
        targetEmberIds: ['E1', 'E3'],
      },
      {
        id: 'B2',
        label: 'East Bellows',
        x: 795,
        y: 480,
        radius: 22,
        targetEmberIds: ['E2', 'E3'],
      },
    ],
    nodes: [
      {
        id: 'N1',
        label: 'NW Anode',
        kind: 'hot',
        x: 212,
        y: 184,
        radius: 22,
        hearthId: 'E1',
        pairedNodeId: 'N4',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C1', 'C3'],
      },
      {
        id: 'N2',
        label: 'NE Anode',
        kind: 'hot',
        x: 748,
        y: 184,
        radius: 22,
        hearthId: 'E2',
        pairedNodeId: 'N3',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C1', 'C4'],
      },
      {
        id: 'N3',
        label: 'SW Cathode',
        kind: 'cold',
        x: 212,
        y: 470,
        radius: 22,
        hearthId: null,
        pairedNodeId: 'N2',
        initialTemp: 15,
        baseTemp: 15,
        adjacentConveyorIds: ['C2', 'C3'],
      },
      {
        id: 'N4',
        label: 'SE Cathode',
        kind: 'cold',
        x: 748,
        y: 470,
        radius: 22,
        hearthId: null,
        pairedNodeId: 'N1',
        initialTemp: 15,
        baseTemp: 15,
        adjacentConveyorIds: ['C2', 'C4'],
      },
    ],
    conveyors: [
      {
        id: 'C1',
        x: 270,
        y: 162,
        w: 420,
        h: 44,
        axis: 'x',
        initialDir: 1,
        speed: 140,
      },
      {
        id: 'C2',
        x: 270,
        y: 448,
        w: 420,
        h: 44,
        axis: 'x',
        initialDir: -1,
        speed: 140,
      },
      {
        id: 'C3',
        x: 190,
        y: 226,
        w: 44,
        h: 202,
        axis: 'y',
        initialDir: 1,
        speed: 140,
      },
      {
        id: 'C4',
        x: 726,
        y: 226,
        w: 44,
        h: 202,
        axis: 'y',
        initialDir: -1,
        speed: 140,
      },
    ],
    doors: [
      {
        id: 'D1',
        label: 'NW Aux Gate',
        x: 84,
        y: 252,
        radius: 24,
        requiredPower: 75,
        isExit: false,
      },
      {
        id: 'D2',
        label: 'SW Aux Gate',
        x: 84,
        y: 410,
        radius: 24,
        requiredPower: 75,
        isExit: false,
      },
      {
        id: 'D3',
        label: 'East Exit Door',
        x: 868,
        y: 328,
        radius: 26,
        requiredPower: 105,
        isExit: true,
      },
    ],
    draftEmitters: [
      {
        id: 'EM1',
        x: 390,
        y: 102,
        vx: 0,
        vy: 185,
        period: 3.8,
        telegraphDuration: 1.05,
        initialDelay: 1.5,
        gustLife: 2.5,
      },
      {
        id: 'EM2',
        x: 570,
        y: 102,
        vx: 0,
        vy: 185,
        period: 4.1,
        telegraphDuration: 1.05,
        initialDelay: 3.1,
        gustLife: 2.5,
      },
      {
        id: 'EM3',
        x: 480,
        y: 554,
        vx: 0,
        vy: -190,
        period: 4.4,
        telegraphDuration: 1.05,
        initialDelay: 2.3,
        gustLife: 2.4,
      },
      {
        id: 'EM4',
        x: 912,
        y: 228,
        vx: -200,
        vy: 0,
        period: 4.9,
        telegraphDuration: 1.1,
        initialDelay: 2.8,
        gustLife: 4.2,
      },
    ],
    initialDrafts: [
      {
        id: 'DR1',
        kind: 'eddy',
        x: 425,
        y: 240,
        vx: 0,
        vy: 122,
        radius: 21,
        minY: 215,
        maxY: 435,
        life: Infinity,
      },
      {
        id: 'DR2',
        kind: 'eddy',
        x: 535,
        y: 415,
        vx: 0,
        vy: -124,
        radius: 21,
        minY: 215,
        maxY: 435,
        life: Infinity,
      },
    ],
  },
  4: {
    number: 4,
    title: 'Room IV: Master Hearth Abyssal Bellows',
    subtitle: 'Survive the 6-node furnace ring, 5 reversing belts, and heavy charcoal drafts',
    startBanner: 'Level 4: Finale — 6-Node Ring, 3 Auxiliary Doors & Heavy Charcoal Drafts!',
    playerStart: { x: 480, y: 328 },
    walls: [
      { id: 'W1', x: 330, y: 234, w: 44, h: 44, label: 'Crucible NW' },
      { id: 'W2', x: 586, y: 234, w: 44, h: 44, label: 'Crucible NE' },
      { id: 'W3', x: 330, y: 378, w: 44, h: 44, label: 'Crucible SW' },
      { id: 'W4', x: 586, y: 378, w: 44, h: 44, label: 'Crucible SE' },
    ],
    embers: [
      {
        id: 'E1',
        label: 'NW Cinder Hearth',
        x: 132,
        y: 150,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.12,
      },
      {
        id: 'E2',
        label: 'NE Cinder Hearth',
        x: 828,
        y: 150,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.12,
      },
      {
        id: 'E3',
        label: 'South Crucible Hearth',
        x: 480,
        y: 528,
        radius: 24,
        initialHeat: 100,
        maxHeat: 100,
        coolRate: 1.15,
      },
    ],
    bellows: [
      {
        id: 'B1',
        label: 'Master Bellows',
        x: 480,
        y: 328,
        radius: 24,
        targetEmberIds: ['E1', 'E2', 'E3'],
      },
    ],
    nodes: [
      {
        id: 'N1',
        label: 'NW Anode',
        kind: 'hot',
        x: 208,
        y: 174,
        radius: 21,
        hearthId: 'E1',
        pairedNodeId: 'N2',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C1', 'C5'],
      },
      {
        id: 'N2',
        label: 'North Cathode',
        kind: 'cold',
        x: 480,
        y: 212,
        radius: 21,
        hearthId: null,
        pairedNodeId: 'N1',
        initialTemp: 14,
        baseTemp: 14,
        adjacentConveyorIds: ['C1', 'C2'],
      },
      {
        id: 'N3',
        label: 'NE Anode',
        kind: 'hot',
        x: 752,
        y: 174,
        radius: 21,
        hearthId: 'E2',
        pairedNodeId: 'N4',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C2', 'C3'],
      },
      {
        id: 'N4',
        label: 'SE Cathode',
        kind: 'cold',
        x: 752,
        y: 480,
        radius: 21,
        hearthId: null,
        pairedNodeId: 'N3',
        initialTemp: 14,
        baseTemp: 14,
        adjacentConveyorIds: ['C3', 'C4'],
      },
      {
        id: 'N5',
        label: 'South Anode',
        kind: 'hot',
        x: 480,
        y: 426,
        radius: 21,
        hearthId: 'E3',
        pairedNodeId: 'N6',
        initialTemp: 98,
        baseTemp: 98,
        adjacentConveyorIds: ['C4', 'C3'],
      },
      {
        id: 'N6',
        label: 'SW Cathode',
        kind: 'cold',
        x: 208,
        y: 480,
        radius: 21,
        hearthId: null,
        pairedNodeId: 'N5',
        initialTemp: 14,
        baseTemp: 14,
        adjacentConveyorIds: ['C4', 'C5'],
      },
    ],
    conveyors: [
      {
        id: 'C1',
        x: 255,
        y: 150,
        w: 185,
        h: 42,
        axis: 'x',
        initialDir: 1,
        speed: 150,
      },
      {
        id: 'C2',
        x: 520,
        y: 150,
        w: 185,
        h: 42,
        axis: 'x',
        initialDir: 1,
        speed: 150,
      },
      {
        id: 'C3',
        x: 730,
        y: 218,
        w: 44,
        h: 220,
        axis: 'y',
        initialDir: 1,
        speed: 150,
      },
      {
        id: 'C4',
        x: 255,
        y: 460,
        w: 450,
        h: 42,
        axis: 'x',
        initialDir: -1,
        speed: 150,
      },
      {
        id: 'C5',
        x: 186,
        y: 218,
        w: 44,
        h: 220,
        axis: 'y',
        initialDir: -1,
        speed: 150,
      },
    ],
    doors: [
      {
        id: 'D1',
        label: 'North Aux Gate',
        x: 480,
        y: 120,
        radius: 24,
        requiredPower: 90,
        isExit: false,
      },
      {
        id: 'D2',
        label: 'West Aux Gate',
        x: 96,
        y: 328,
        radius: 24,
        requiredPower: 90,
        isExit: false,
      },
      {
        id: 'D3',
        label: 'Master Exit Door',
        x: 864,
        y: 328,
        radius: 26,
        requiredPower: 130,
        isExit: true,
      },
    ],
    draftEmitters: [
      {
        id: 'EM1',
        x: 345,
        y: 102,
        vx: 0,
        vy: 195,
        period: 3.5,
        telegraphDuration: 1.0,
        initialDelay: 1.3,
        gustLife: 2.35,
      },
      {
        id: 'EM2',
        x: 615,
        y: 102,
        vx: 0,
        vy: 195,
        period: 3.7,
        telegraphDuration: 1.0,
        initialDelay: 2.7,
        gustLife: 2.35,
      },
      {
        id: 'EM3',
        x: 48,
        y: 245,
        vx: 205,
        vy: 0,
        period: 4.3,
        telegraphDuration: 1.05,
        initialDelay: 2.0,
        gustLife: 4.1,
      },
      {
        id: 'EM4',
        x: 912,
        y: 412,
        vx: -205,
        vy: 0,
        period: 4.6,
        telegraphDuration: 1.05,
        initialDelay: 3.2,
        gustLife: 4.1,
      },
    ],
    initialDrafts: [
      {
        id: 'DR1',
        kind: 'eddy',
        x: 310,
        y: 171,
        vx: 130,
        vy: 0,
        radius: 21,
        minX: 265,
        maxX: 695,
        life: Infinity,
      },
      {
        id: 'DR2',
        kind: 'eddy',
        x: 650,
        y: 481,
        vx: -135,
        vy: 0,
        radius: 21,
        minX: 265,
        maxX: 695,
        life: Infinity,
      },
      {
        id: 'DR3',
        kind: 'eddy',
        x: 392,
        y: 255,
        vx: 0,
        vy: 128,
        radius: 20,
        minY: 225,
        maxY: 430,
        life: Infinity,
      },
    ],
  },
};
const TOTAL_LEVELS = Object.keys(LEVEL_DEFINITIONS).length;
function getLevelDefinition(levelNumber) {
  return LEVEL_DEFINITIONS[levelNumber] || LEVEL_DEFINITIONS[1];
}

// --- src/state.js ---


/**
 * Create a fresh, deterministic game state for a given screen and level index.
 * @param {number} levelNumber - 1 or 2
 * @param {'title'|'playing'|'level_win'|'game_win'|'lose'} screen
 * @returns {object}
 */
function createGameState(levelNumber = 1, screen = 'playing') {
  const def = getLevelDefinition(levelNumber);

  return {
    screen,
    levelNumber: def.number,
    levelTitle: def.title,
    levelSubtitle: def.subtitle,
    elapsed: 0,
    loseReason: '',
    activationCount: 0,
    totalHarvested: 0,
    reversalsTriggered: 0,
    lastDeltaT: 0,
    lastHarvestGain: 0,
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
      invulnTimer: 0,
      walkPhase: 0,
      harvestFlash: 0,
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

// --- src/audio.js ---
/**
 * Procedural Web Audio synthesizer for blacksmith bellows, thermopile arcs,
 * conveyor reversals, auxiliary door locks, and charcoal draft hits.
 */
class ForgeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  play(event) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    switch (event) {
      case 'harvest':
        this.#tone(340, 620, 0.14, 'triangle', 0.14);
        this.#tone(520, 880, 0.12, 'sine', 0.08, 0.03);
        break;
      case 'reverse':
        this.#tone(160, 95, 0.22, 'sawtooth', 0.16);
        this.#tone(290, 440, 0.18, 'square', 0.09, 0.06);
        break;
      case 'bellows':
        this.#noise(0.28, 420, 0.15);
        this.#tone(110, 155, 0.2, 'sine', 0.1);
        break;
      case 'doorCharge':
        this.#tone(280, 390, 0.08, 'sine', 0.07);
        break;
      case 'doorOpen':
        this.#tone(330, 495, 0.18, 'triangle', 0.16);
        this.#tone(495, 660, 0.24, 'sine', 0.14, 0.08);
        break;
      case 'draftHit':
        this.#noise(0.22, 950, 0.18);
        this.#tone(150, 75, 0.2, 'sawtooth', 0.14);
        break;
      case 'dash':
        this.#noise(0.11, 700, 0.09);
        break;
      case 'win':
        this.#tone(392, 523, 0.18, 'triangle', 0.16);
        this.#tone(523, 784, 0.28, 'sine', 0.16, 0.12);
        break;
      case 'lose':
        this.#tone(220, 110, 0.32, 'sawtooth', 0.14);
        this.#tone(146, 82, 0.36, 'triangle', 0.12, 0.16);
        break;
      default:
        break;
    }
  }

  #tone(freqStart, freqEnd, duration, type, gainPeak, delay = 0) {
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  #noise(duration, filterFreq, gainPeak) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }
}

// --- src/physics.js ---
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}
function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/**
 * Push a circle out of an axis-aligned rectangle if overlapping.
 */
function resolveCircleRect(entity, rect) {
  const closestX = clamp(entity.x, rect.x, rect.x + rect.w);
  const closestY = clamp(entity.y, rect.y, rect.y + rect.h);
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const d2 = dx * dx + dy * dy;

  if (d2 >= entity.radius * entity.radius) return false;

  if (d2 > 1e-6) {
    const d = Math.sqrt(d2);
    const overlap = entity.radius - d;
    entity.x += (dx / d) * overlap;
    entity.y += (dy / d) * overlap;
    return true;
  }

  // Fallback when circle center is deep inside the rect
  const leftPen = entity.x - rect.x;
  const rightPen = rect.x + rect.w - entity.x;
  const topPen = entity.y - rect.y;
  const bottomPen = rect.y + rect.h - entity.y;
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

  if (minPen === leftPen) entity.x = rect.x - entity.radius;
  else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
  else if (minPen === topPen) entity.y = rect.y - entity.radius;
  else entity.y = rect.y + rect.h + entity.radius;

  return true;
}
function pointInRect(x, y, rect, pad = 0) {
  return (
    x >= rect.x - pad &&
    x <= rect.x + rect.w + pad &&
    y >= rect.y - pad &&
    y <= rect.y + rect.h + pad
  );
}
function computeConveyorVelocity(player, conveyors) {
  let cx = 0;
  let cy = 0;
  for (const conv of conveyors) {
    if (pointInRect(player.x, player.y, conv, 4)) {
      if (conv.axis === 'x') {
        cx += conv.dir * conv.speed;
      } else {
        cy += conv.dir * conv.speed;
      }
    }
  }
  return { cx, cy };
}

/**
 * Advance player kinematics, dash, conveyor advection, and sprite-vs-wall collisions.
 */
function stepPlayerMovement(state, input, dt) {
  const { player, walls, conveyors } = state;

  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  player.harvestFlash = Math.max(0, player.harvestFlash - dt);

  let moveX = input.moveX || 0;
  let moveY = input.moveY || 0;
  const len = Math.hypot(moveX, moveY);
  if (len > 1e-4) {
    moveX /= len;
    moveY /= len;
    player.facingX = moveX;
    player.facingY = moveY;
  }

  if (input.dashPressed && player.dashCooldown <= 0 && player.dashTimer <= 0) {
    player.dashTimer = PLAYER_CONFIG.dashDuration;
    player.dashCooldown = PLAYER_CONFIG.dashCooldown;
    player.dashDirX = len > 1e-4 ? moveX : player.facingX;
    player.dashDirY = len > 1e-4 ? moveY : player.facingY;
    state.soundEvents.push('dash');
  }

  const { cx, cy } = computeConveyorVelocity(player, conveyors);

  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.vx = player.dashDirX * PLAYER_CONFIG.dashSpeed;
    player.vy = player.dashDirY * PLAYER_CONFIG.dashSpeed;
  } else {
    player.vx = moveX * PLAYER_CONFIG.speed + cx;
    player.vy = moveY * PLAYER_CONFIG.speed + cy;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (Math.hypot(player.vx, player.vy) > 12) {
    player.walkPhase += dt * 11;
  }

  // Clamp inside forge room boundaries
  player.x = clamp(player.x, PLAYFIELD.left + player.radius, PLAYFIELD.right - player.radius);
  player.y = clamp(player.y, PLAYFIELD.top + player.radius, PLAYFIELD.bottom - player.radius);

  // Resolve obstacle collisions
  for (const wall of walls) {
    resolveCircleRect(player, wall);
  }
}

// --- src/thermopile.js ---
function getNodeDeltaT(state, node) {
  const paired = state.nodes.find((n) => n.id === node.pairedNodeId);
  if (!paired) return 0;
  return Math.abs(node.temp - paired.temp);
}
function stepEmbersAndNodes(state, dt) {
  for (const ember of state.embers) {
    // Cooling rate accelerates when chilled by active dying charcoal drafts
    const effectiveRate = ember.coolRate * (1 + ember.chillIntensity);
    ember.heat = Math.max(0, ember.heat - effectiveRate * dt);
    ember.chillIntensity = Math.max(0, ember.chillIntensity - dt * 3.5);
  }

  for (const node of state.nodes) {
    node.cooldownTimer = Math.max(0, node.cooldownTimer - dt);
    node.pulseAnim = Math.max(0, node.pulseAnim - dt * 2.4);

    if (node.kind === 'hot' && node.hearthId) {
      const ember = state.embers.find((e) => e.id === node.hearthId);
      if (ember) {
        node.temp += (ember.heat - node.temp) * Math.min(1, dt * 4.5);
      }
    } else {
      // Cold cathode recovers back down toward bellows base temperature
      if (node.temp > node.baseTemp) {
        node.temp = Math.max(
          node.baseTemp,
          node.temp - THERMOPILE_CONFIG.coldRecoveryRate * dt
        );
      }
    }
  }

  for (const b of state.bellows) {
    b.cooldownTimer = Math.max(0, b.cooldownTimer - dt);
    b.pumpAnim = Math.max(0, b.pumpAnim - dt * 2.2);
  }
}
function activateThermopileNode(state, node) {
  if (node.cooldownTimer > 0) {
    return { activated: false, reason: 'cooldown' };
  }

  const paired = state.nodes.find((n) => n.id === node.pairedNodeId);
  const deltaT = getNodeDeltaT(state, node);

  if (deltaT < THERMOPILE_CONFIG.minDeltaT) {
    state.floatingTexts.push({
      x: node.x,
      y: node.y - 26,
      text: 'LOW ΔT!',
      color: '#9fb4c7',
      life: 0.9,
      maxLife: 0.9,
    });
    return { activated: false, reason: 'low_gradient' };
  }

  const gain = Math.max(8, Math.round(deltaT * THERMOPILE_CONFIG.harvestScale));
  const beforeCap = state.player.capacitor;
  state.player.capacitor = clamp(
    state.player.capacitor + gain,
    0,
    state.player.maxCapacitor
  );
  const actualStored = state.player.capacitor - beforeCap;

  node.cooldownTimer = THERMOPILE_CONFIG.nodeCooldown;
  node.pulseAnim = 1;
  if (paired) paired.pulseAnim = 0.75;

  // Drawing a thermal gradient slightly cools the hot ember and warms the cold sink
  const hotNode = node.kind === 'hot' ? node : paired;
  const coldNode = node.kind === 'cold' ? node : paired;
  if (hotNode && hotNode.hearthId) {
    const ember = state.embers.find((e) => e.id === hotNode.hearthId);
    if (ember) {
      ember.heat = Math.max(0, ember.heat - THERMOPILE_CONFIG.emberHarvestDrain);
    }
  }
  if (coldNode && coldNode.kind === 'cold') {
    coldNode.temp = Math.min(95, coldNode.temp + THERMOPILE_CONFIG.coldWarmup);
  }

  state.activationCount += 1;
  state.totalHarvested += gain;
  state.lastDeltaT = Math.round(deltaT);
  state.lastHarvestGain = gain;
  state.player.harvestFlash = 0.35;
  state.soundEvents.push('harvest');

  if (paired) {
    state.heatArcs.push({
      x1: node.x,
      y1: node.y,
      x2: paired.x,
      y2: paired.y,
      life: 0.45,
      maxLife: 0.45,
      color: '#ff9f43',
    });
  }

  state.floatingTexts.push({
    x: node.x,
    y: node.y - 28,
    text: actualStored > 0 ? `+${actualStored}⚡ (Δ${Math.round(deltaT)}°)` : `CAP FULL!`,
    color: actualStored > 0 ? '#ffd166' : '#ff8c61',
    life: 1.05,
    maxLife: 1.05,
  });

  const isReversalPulse =
    state.activationCount % THERMOPILE_CONFIG.reversalPeriod === 0;

  return { activated: true, gain, actualStored, deltaT, isReversalPulse };
}
function pumpBellows(state, bellows) {
  if (bellows.cooldownTimer > 0) {
    return { stoked: false, reason: 'cooldown' };
  }

  bellows.cooldownTimer = THERMOPILE_CONFIG.bellowsCooldown;
  bellows.pumpAnim = 1;

  for (const emberId of bellows.targetEmberIds) {
    const ember = state.embers.find((e) => e.id === emberId);
    if (ember) {
      ember.heat = clamp(
        ember.heat + THERMOPILE_CONFIG.bellowsStokeHeat,
        0,
        ember.maxHeat
      );
      state.heatArcs.push({
        x1: bellows.x,
        y1: bellows.y,
        x2: ember.x,
        y2: ember.y,
        life: 0.5,
        maxLife: 0.5,
        color: '#ff6a1a',
      });
    }
  }

  state.player.warmth = clamp(
    state.player.warmth + THERMOPILE_CONFIG.bellowsWarmthRestore,
    0,
    state.player.maxWarmth
  );

  state.soundEvents.push('bellows');
  state.floatingTexts.push({
    x: bellows.x,
    y: bellows.y - 28,
    text: `+${THERMOPILE_CONFIG.bellowsStokeHeat}° STOKED!`,
    color: '#ff9a44',
    life: 1.1,
    maxLife: 1.1,
  });

  return { stoked: true };
}

// --- src/engine.js ---
function spawnBurstParticles(state, x, y, color, count = 10, speed = 90) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const mag = speed * (0.45 + Math.random() * 0.7);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag,
      radius: 2 + Math.random() * 2.5,
      color,
      life: 0.4 + Math.random() * 0.35,
      maxLife: 0.75,
    });
  }
}

/**
 * Reverse every conveyor belt adjacent to the activated thermopile node.
 * Triggered on every third activation.
 */
function reverseAdjacentConveyors(state, node) {
  const reversedIds = [];
  for (const convId of node.adjacentConveyorIds || []) {
    const conv = state.conveyors.find((c) => c.id === convId);
    if (conv) {
      conv.dir *= -1;
      conv.reverseFlash = 0.85;
      reversedIds.push(conv.id);
      spawnBurstParticles(
        state,
        conv.x + conv.w / 2,
        conv.y + conv.h / 2,
        '#7cc4d9',
        8,
        75
      );
    }
  }
  state.reversalsTriggered += 1;
  state.screenShake = Math.max(state.screenShake, 6);
  state.soundEvents.push('reverse');
  state.bannerMessage = '3RD ACTIVATION! Adjacent conveyors REVERSED!';
  state.bannerTimer = 2.4;
  state.floatingTexts.push({
    x: node.x,
    y: node.y - 46,
    text: 'CONVEYORS REVERSED!',
    color: '#7cc4d9',
    life: 1.3,
    maxLife: 1.3,
  });
  return reversedIds;
}
function findNearestInteractable(state) {
  const { player } = state;
  let best = null;
  let bestDist = PLAYER_CONFIG.interactRange;

  for (const node of state.nodes) {
    const d = dist(player.x, player.y, node.x, node.y);
    if (d <= bestDist + node.radius * 0.4) {
      bestDist = d;
      best = { type: 'node', entity: node, distance: d };
    }
  }

  for (const b of state.bellows) {
    const d = dist(player.x, player.y, b.x, b.y);
    if (d < bestDist + b.radius * 0.4) {
      bestDist = d;
      best = { type: 'bellows', entity: b, distance: d };
    }
  }

  for (const door of state.doors) {
    const d = dist(player.x, player.y, door.x, door.y);
    if (d < bestDist + door.radius * 0.4) {
      bestDist = d;
      best = { type: 'door', entity: door, distance: d };
    }
  }

  return best;
}
function tryActivateNode(state, node) {
  const res = activateThermopileNode(state, node);
  if (res.activated) {
    spawnBurstParticles(state, node.x, node.y, '#ffd166', 12, 110);
    if (res.isReversalPulse) {
      reverseAdjacentConveyors(state, node);
    }
  }
  return res;
}
function handlePlayerInteract(state, explicitTarget = null) {
  const target = explicitTarget || findNearestInteractable(state);
  if (!target) return null;

  if (target.type === 'node') {
    return tryActivateNode(state, target.entity);
  }
  if (target.type === 'bellows') {
    const res = pumpBellows(state, target.entity);
    if (res.stoked) {
      spawnBurstParticles(state, target.entity.x, target.entity.y, '#ff6a1a', 14, 120);
    }
    return res;
  }
  if (target.type === 'door') {
    return transferToDoor(state, target.entity, DOOR_CONFIG.burstTransfer);
  }
  return null;
}
function transferToDoor(state, door, maxAmount) {
  if (door.unlocked || state.player.capacitor <= 0) return 0;
  const needed = door.requiredPower - door.power;
  const amount = Math.min(state.player.capacitor, needed, maxAmount);
  if (amount <= 0) return 0;

  state.player.capacitor -= amount;
  door.power += amount;
  door.pulseAnim = 0.7;

  if (door.power >= door.requiredPower - 1e-4) {
    door.power = door.requiredPower;
    door.unlocked = true;
    door.pulseAnim = 1;
    state.soundEvents.push('doorOpen');
    spawnBurstParticles(state, door.x, door.y, '#48c774', 18, 130);
    state.floatingTexts.push({
      x: door.x,
      y: door.y - 30,
      text: `${door.label.toUpperCase()} OPEN!`,
      color: '#48c774',
      life: 1.35,
      maxLife: 1.35,
    });
    state.bannerMessage = areAllDoorsUnlocked(state)
      ? 'All Auxiliary Doors POWERED! Enter the Exit Door!'
      : `${door.label} powered! Power remaining auxiliary door.`;
    state.bannerTimer = 2.8;
  }
  return amount;
}
function areAllDoorsUnlocked(state) {
  return state.doors.every((d) => d.unlocked);
}
function stepDoors(state, dt) {
  const { player } = state;
  let transferredAny = false;

  for (const door of state.doors) {
    door.pulseAnim = Math.max(0, door.pulseAnim - dt * 2.2);
    const d = dist(player.x, player.y, door.x, door.y);

    if (!door.unlocked && d <= door.radius + player.radius + 16 && player.capacitor > 0) {
      const moved = transferToDoor(state, door, DOOR_CONFIG.transferRate * dt);
      if (moved > 0) transferredAny = true;
    }

    // Win check: all auxiliary doors powered and player reaches the Exit Door
    if (
      door.isExit &&
      door.unlocked &&
      areAllDoorsUnlocked(state) &&
      d <= door.radius + player.radius + 6
    ) {
      state.screen = state.levelNumber < TOTAL_LEVELS ? 'level_win' : 'game_win';
      state.soundEvents.push('win');
      return;
    }
  }

  if (transferredAny && Math.floor(state.elapsed * 10) !== Math.floor((state.elapsed - dt) * 10)) {
    state.soundEvents.push('doorCharge');
  }
}
function stepDrafts(state, dt) {
  for (const em of state.draftEmitters) {
    em.timer -= dt;
    em.telegraphing = em.timer <= em.telegraphDuration;
    if (em.timer <= 0) {
      em.timer = em.period;
      em.telegraphing = false;
      state.drafts.push({
        id: `${em.id}_${Math.round(state.elapsed * 100)}`,
        kind: 'gust',
        x: em.x,
        y: em.y,
        vx: em.vx,
        vy: em.vy,
        radius: DRAFT_CONFIG.gustRadius,
        life: em.gustLife,
      });
      spawnBurstParticles(state, em.x, em.y, '#7cc4d9', 6, 60);
    }
  }

  const { player } = state;

  for (let i = state.drafts.length - 1; i >= 0; i--) {
    const dr = state.drafts[i];
    dr.x += dr.vx * dt;
    dr.y += dr.vy * dt;

    if (dr.kind === 'eddy') {
      if (dr.minX !== undefined && dr.x <= dr.minX) {
        dr.x = dr.minX;
        dr.vx = Math.abs(dr.vx);
      } else if (dr.maxX !== undefined && dr.x >= dr.maxX) {
        dr.x = dr.maxX;
        dr.vx = -Math.abs(dr.vx);
      }
      if (dr.minY !== undefined && dr.y <= dr.minY) {
        dr.y = dr.minY;
        dr.vy = Math.abs(dr.vy);
      } else if (dr.maxY !== undefined && dr.y >= dr.maxY) {
        dr.y = dr.maxY;
        dr.vy = -Math.abs(dr.vy);
      }
    } else {
      dr.life -= dt;
      const outOfBounds =
        dr.x < PLAYFIELD.left - 36 ||
        dr.x > PLAYFIELD.right + 36 ||
        dr.y < PLAYFIELD.top - 36 ||
        dr.y > PLAYFIELD.bottom + 36;
      if (dr.life <= 0 || outOfBounds) {
        state.drafts.splice(i, 1);
        continue;
      }
    }

    // Dying charcoal drafts chill nearby cooling embers
    for (const ember of state.embers) {
      if (dist(dr.x, dr.y, ember.x, ember.y) <= dr.radius + ember.radius + 10) {
        ember.chillIntensity = DRAFT_CONFIG.emberChillMultiplier;
      }
    }

    // Sprite collision with player (dash grants brief dodge invulnerability)
    if (
      player.invulnTimer <= 0 &&
      player.dashTimer <= 0 &&
      dist(player.x, player.y, dr.x, dr.y) < player.radius + dr.radius - 2
    ) {
      player.warmth = Math.max(0, player.warmth - DRAFT_CONFIG.warmthDamage);
      player.invulnTimer = PLAYER_CONFIG.invulnDuration;

      const dx = player.x - dr.x;
      const dy = player.y - dr.y;
      const d = Math.hypot(dx, dy) || 1;
      player.x = clamp(
        player.x + (dx / d) * 18,
        PLAYFIELD.left + player.radius,
        PLAYFIELD.right - player.radius
      );
      player.y = clamp(
        player.y + (dy / d) * 18,
        PLAYFIELD.top + player.radius,
        PLAYFIELD.bottom - player.radius
      );
      for (const wall of state.walls) {
        resolveCircleRect(player, wall);
      }

      state.screenShake = Math.max(state.screenShake, 9);
      state.soundEvents.push('draftHit');
      spawnBurstParticles(state, player.x, player.y, '#7cc4d9', 12, 115);
      state.floatingTexts.push({
        x: player.x,
        y: player.y - 26,
        text: `-${DRAFT_CONFIG.warmthDamage} WARMTH!`,
        color: '#7cc4d9',
        life: 1.0,
        maxLife: 1.0,
      });
    }
  }
}
function checkLoseConditions(state) {
  if (state.screen !== 'playing') return;

  if (state.player.warmth <= 0) {
    state.player.warmth = 0;
    state.screen = 'lose';
    state.loseReason = 'Core Warmth extinguished by dying charcoal drafts.';
    state.soundEvents.push('lose');
    return;
  }

  const remainingDoorNeed = state.doors.reduce(
    (sum, d) => sum + Math.max(0, d.requiredPower - d.power),
    0
  );
  const allEmbersDead =
    state.embers.length > 0 && state.embers.every((e) => e.heat <= 0.5);

  if (allEmbersDead && state.player.capacitor + 0.5 < remainingDoorNeed) {
    state.screen = 'lose';
    state.loseReason =
      'All cinder embers cooled cold before the auxiliary doors were powered.';
    state.soundEvents.push('lose');
  }
}
function stepConveyors(state, dt) {
  for (const conv of state.conveyors) {
    conv.scrollOffset = (conv.scrollOffset + conv.dir * conv.speed * dt) % 32;
    conv.reverseFlash = Math.max(0, conv.reverseFlash - dt * 1.4);
  }
}
function stepVisualEffects(state, dt) {
  state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  state.screenShake = Math.max(0, state.screenShake - dt * 18);

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.heatArcs.length - 1; i >= 0; i--) {
    state.heatArcs[i].life -= dt;
    if (state.heatArcs[i].life <= 0) state.heatArcs.splice(i, 1);
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.y -= 26 * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}

/**
 * Advance one simulation step when state.screen === 'playing'.
 */
function stepGame(state, input, rawDt) {
  if (state.screen !== 'playing') return state;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsed += dt;

  stepPlayerMovement(state, input, dt);
  stepEmbersAndNodes(state, dt);
  stepConveyors(state, dt);
  stepDrafts(state, dt);
  stepDoors(state, dt);

  state.nearbyTarget = findNearestInteractable(state);

  if (input.interactPressed && state.screen === 'playing') {
    handlePlayerInteract(state, input.clickedTarget || state.nearbyTarget);
  }

  checkLoseConditions(state);
  stepVisualEffects(state, dt);
  return state;
}

// --- src/input.js ---
class InputController {
  constructor(canvas, onShortcut = null) {
    this.canvas = canvas;
    this.onShortcut = onShortcut;
    this.keysDown = new Set();
    this.interactQueued = false;
    this.dashQueued = false;
    this.pointer = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, inside: false };
    this.moveTarget = null; // { x, y, autoInteract: { type, entity } | null }
    this.hoveredTarget = null;

    this.#bindEvents();
  }

  #bindEvents() {
    this._onKeyDown = (e) => {
      const code = e.code;
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'Enter',
          'NumpadEnter',
        ].includes(code)
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (code === 'KeyE' || code === 'Space') {
          this.interactQueued = true;
        } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyQ') {
          this.dashQueued = true;
        } else if (code === 'KeyR' && this.onShortcut) {
          this.onShortcut('restart');
        } else if (code === 'KeyM' && this.onShortcut) {
          this.onShortcut('mute');
        } else if ((code === 'Enter' || code === 'NumpadEnter') && this.onShortcut) {
          this.onShortcut('confirm');
        } else if (code === 'Digit1' && this.onShortcut) {
          this.onShortcut('level1');
        } else if (code === 'Digit2' && this.onShortcut) {
          this.onShortcut('level2');
        } else if (code === 'Digit3' && this.onShortcut) {
          this.onShortcut('level3');
        } else if (code === 'Digit4' && this.onShortcut) {
          this.onShortcut('level4');
        }
      }

      this.keysDown.add(code);
      if (this.#isMoveKey(code)) {
        this.moveTarget = null;
      }
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.code);
    };

    this._onMouseMove = (e) => {
      const pt = this.#toCanvasCoords(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.inside = true;
    };

    this._onMouseLeave = () => {
      this.pointer.inside = false;
    };

    this._onMouseDown = (e) => {
      const pt = this.#toCanvasCoords(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      if (this.onShortcut) {
        this.onShortcut('unlockAudio');
      }

      if (e.button === 2) {
        this.dashQueued = true;
        return;
      }
      if (e.button === 0) {
        this._pendingClick = pt;
      }
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
  }

  #isMoveKey(code) {
    return [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ].includes(code);
  }

  #toCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / (rect.width || CANVAS_WIDTH);
    const scaleY = CANVAS_HEIGHT / (rect.height || CANVAS_HEIGHT);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  #findEntityAt(state, x, y) {
    for (const node of state.nodes) {
      if (dist(x, y, node.x, node.y) <= node.radius + 14) {
        return { type: 'node', entity: node };
      }
    }
    for (const b of state.bellows) {
      if (dist(x, y, b.x, b.y) <= b.radius + 14) {
        return { type: 'bellows', entity: b };
      }
    }
    for (const door of state.doors) {
      if (dist(x, y, door.x, door.y) <= door.radius + 16) {
        return { type: 'door', entity: door };
      }
    }
    return null;
  }

  clearTransient() {
    this.interactQueued = false;
    this.dashQueued = false;
    this.moveTarget = null;
    this._pendingClick = null;
  }

  /**
   * Sample keyboard + mouse state into an engine-ready frame input object.
   */
  sample(state) {
    this.hoveredTarget = this.pointer.inside
      ? this.#findEntityAt(state, this.pointer.x, this.pointer.y)
      : null;

    let clickedTarget = null;
    if (this._pendingClick && state.screen === 'playing') {
      const pt = this._pendingClick;
      this._pendingClick = null;
      const target = this.#findEntityAt(state, pt.x, pt.y);
      if (target) {
        const d = dist(state.player.x, state.player.y, target.entity.x, target.entity.y);
        if (d <= PLAYER_CONFIG.interactRange + target.entity.radius * 0.45) {
          this.interactQueued = true;
          clickedTarget = target;
          this.moveTarget = null;
        } else {
          this.moveTarget = {
            x: target.entity.x,
            y: target.entity.y,
            autoInteract: target,
          };
        }
      } else {
        this.moveTarget = { x: pt.x, y: pt.y, autoInteract: null };
      }
    } else {
      this._pendingClick = null;
    }

    let moveX = 0;
    let moveY = 0;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) moveX -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) moveX += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) moveY -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) moveY += 1;

    if (moveX === 0 && moveY === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - state.player.x;
      const dy = this.moveTarget.y - state.player.y;
      const d = Math.hypot(dx, dy);
      const stopDist = this.moveTarget.autoInteract
        ? PLAYER_CONFIG.interactRange * 0.72
        : 10;
      if (d <= stopDist) {
        if (this.moveTarget.autoInteract) {
          this.interactQueued = true;
          clickedTarget = this.moveTarget.autoInteract;
        }
        this.moveTarget = null;
      } else {
        moveX = dx / d;
        moveY = dy / d;
      }
    }

    const interactPressed = this.interactQueued;
    const dashPressed = this.dashQueued;
    this.interactQueued = false;
    this.dashQueued = false;

    return {
      moveX,
      moveY,
      interactPressed,
      dashPressed,
      clickedTarget,
    };
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
  }
}

// --- src/renderer.js ---
function renderRoomBackdrop(ctx, state) {
  // Base stone & forge floor
  ctx.fillStyle = COLORS.floorBase;
  ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT);

  // Flagstone grid inside playfield
  ctx.strokeStyle = COLORS.floorGrid;
  ctx.lineWidth = 1;
  const tile = 48;
  for (let x = PLAYFIELD.left; x <= PLAYFIELD.right; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, PLAYFIELD.top);
    ctx.lineTo(x, PLAYFIELD.bottom);
    ctx.stroke();
  }
  for (let y = PLAYFIELD.top; y <= PLAYFIELD.bottom; y += tile) {
    ctx.beginPath();
    ctx.moveTo(PLAYFIELD.left, y);
    ctx.lineTo(PLAYFIELD.right, y);
    ctx.stroke();
  }

  // Ambient forge glow around active embers
  for (const ember of state.embers) {
    const ratio = ember.heat / ember.maxHeat;
    if (ratio <= 0.02) continue;
    const grad = ctx.createRadialGradient(
      ember.x,
      ember.y,
      10,
      ember.x,
      ember.y,
      135
    );
    grad.addColorStop(0, `rgba(255, 118, 28, ${0.26 * ratio})`);
    grad.addColorStop(1, 'rgba(255, 118, 28, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, 135, 0, Math.PI * 2);
    ctx.fill();
  }

  // Perimeter stone masonry walls
  ctx.fillStyle = COLORS.stoneDark;
  ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, WALL_THICKNESS);
  ctx.fillRect(0, PLAYFIELD.bottom, CANVAS_WIDTH, WALL_THICKNESS);
  ctx.fillRect(0, HUD_HEIGHT, WALL_THICKNESS, CANVAS_HEIGHT - HUD_HEIGHT);
  ctx.fillRect(PLAYFIELD.right, HUD_HEIGHT, WALL_THICKNESS, CANVAS_HEIGHT - HUD_HEIGHT);

  // Inner iron bevel trim
  ctx.strokeStyle = '#473c38';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    PLAYFIELD.left,
    PLAYFIELD.top,
    PLAYFIELD.right - PLAYFIELD.left,
    PLAYFIELD.bottom - PLAYFIELD.top
  );

  // Obstacle walls / anvil blocks / iron pillars
  for (const wall of state.walls) {
    ctx.fillStyle = '#2b2629';
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.strokeStyle = '#5a5055';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);

    // Rivet accents
    ctx.fillStyle = '#746a6f';
    for (const [rx, ry] of [
      [wall.x + 7, wall.y + 7],
      [wall.x + wall.w - 7, wall.y + 7],
      [wall.x + 7, wall.y + wall.h - 7],
      [wall.x + wall.w - 7, wall.y + wall.h - 7],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function renderThermopileWiring(ctx, state, activeNode) {
  // Draw paired thermopile copper bridges
  const drawnPairs = new Set();
  for (const node of state.nodes) {
    const paired = state.nodes.find((n) => n.id === node.pairedNodeId);
    if (!paired) continue;
    const key = [node.id, paired.id].sort().join('-');
    if (drawnPairs.has(key)) continue;
    drawnPairs.add(key);

    const deltaT = getNodeDeltaT(state, node);
    const activeGlow = Math.min(1, deltaT / 80);

    ctx.save();
    ctx.strokeStyle = `rgba(200, 115, 59, ${0.35 + activeGlow * 0.45})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(paired.x, paired.y);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 209, 102, ${0.2 + activeGlow * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -state.elapsed * 28;
    ctx.beginPath();
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(paired.x, paired.y);
    ctx.stroke();
    ctx.restore();
  }

  // Highlight adjacent conveyors when hovering or standing near a node
  if (activeNode) {
    const isNextReverse = state.activationCount % 3 === 2;
    ctx.save();
    ctx.strokeStyle = isNextReverse ? '#7cc4d9' : 'rgba(240, 154, 82, 0.72)';
    ctx.lineWidth = isNextReverse ? 2.6 : 1.8;
    ctx.setLineDash([5, 5]);
    for (const convId of activeNode.adjacentConveyorIds || []) {
      const conv = state.conveyors.find((c) => c.id === convId);
      if (!conv) continue;
      ctx.beginPath();
      ctx.moveTo(activeNode.x, activeNode.y);
      ctx.lineTo(conv.x + conv.w / 2, conv.y + conv.h / 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function renderBellows(ctx, state, highlightedId) {
  for (const b of state.bellows) {
    const pump = Math.sin(state.elapsed * 3.2) * 0.1 + b.pumpAnim * 0.28;
    const isHighlighted = highlightedId === b.id;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(1 + pump * 0.15, 1 - pump * 0.12);

    // Wooden & leather bellows silhouette
    ctx.fillStyle = '#4d2c1d';
    ctx.strokeStyle = isHighlighted ? '#ffd166' : '#a66a3c';
    ctx.lineWidth = isHighlighted ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.lineTo(14, -20);
    ctx.lineTo(24, 0);
    ctx.lineTo(14, 20);
    ctx.lineTo(-22, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass nozzle
    ctx.fillStyle = COLORS.copperBright;
    ctx.fillRect(20, -5, 9, 10);

    // Pleat lines
    ctx.strokeStyle = '#7d4a2d';
    ctx.lineWidth = 1.5;
    for (const px of [-10, -2, 6]) {
      ctx.beginPath();
      ctx.moveTo(px, -13);
      ctx.lineTo(px, 13);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = b.cooldownTimer > 0 ? COLORS.textMuted : '#ffcf70';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      b.cooldownTimer > 0 ? `BELLOWS ${b.cooldownTimer.toFixed(1)}s` : 'STOKE BELLOWS [E]',
      b.x,
      b.y + 34
    );
  }
}
function renderConveyors(ctx, state) {
  for (const conv of state.conveyors) {
    const flashing = conv.reverseFlash > 0;
    ctx.save();
    ctx.fillStyle = flashing ? '#263a47' : '#25292e';
    ctx.fillRect(conv.x, conv.y, conv.w, conv.h);

    ctx.strokeStyle = flashing ? '#7cc4d9' : COLORS.ironRim;
    ctx.lineWidth = flashing ? 3 : 2;
    ctx.strokeRect(conv.x, conv.y, conv.w, conv.h);

    // Clip animated directional chevrons inside belt bed
    ctx.beginPath();
    ctx.rect(conv.x + 3, conv.y + 3, conv.w - 6, conv.h - 6);
    ctx.clip();

    ctx.strokeStyle = flashing ? '#b4ecff' : '#e09145';
    ctx.lineWidth = 2.6;
    const step = 32;
    const offset = ((conv.scrollOffset % step) + step) % step;

    if (conv.axis === 'x') {
      const cy = conv.y + conv.h / 2;
      for (let x = conv.x - step + offset; x < conv.x + conv.w + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x - 6 * conv.dir, cy - 10);
        ctx.lineTo(x + 6 * conv.dir, cy);
        ctx.lineTo(x - 6 * conv.dir, cy + 10);
        ctx.stroke();
      }
    } else {
      const cx = conv.x + conv.w / 2;
      for (let y = conv.y - step + offset; y < conv.y + conv.h + step; y += step) {
        ctx.beginPath();
        ctx.moveTo(cx - 10, y - 6 * conv.dir);
        ctx.lineTo(cx, y + 6 * conv.dir);
        ctx.lineTo(cx + 10, y - 6 * conv.dir);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
function renderEmbers(ctx, state) {
  for (const ember of state.embers) {
    const ratio = ember.heat / ember.maxHeat;
    const flicker = Math.sin(state.elapsed * 9 + ember.x) * 2.5 * ratio;

    // Stone brazier rim
    ctx.fillStyle = '#2d2424';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ember.chillIntensity > 0.2 ? COLORS.coldCyan : '#6e5246';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glowing coal core
    const r = Math.max(4, ember.radius * (0.38 + 0.56 * ratio) + flicker);
    ctx.fillStyle =
      ratio > 0.55 ? COLORS.emberHot : ratio > 0.2 ? '#b84414' : COLORS.emberDead;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius - 2, 0, Math.PI * 2);
    ctx.fill();

    if (ratio > 0.08) {
      ctx.fillStyle = ratio > 0.45 ? COLORS.emberCore : '#ff8c42';
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Label & live ember heat
    ctx.fillStyle = ratio < 0.25 ? '#ff7b7b' : '#ffd8a8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(ember.heat)}°C`, ember.x, ember.y + 4);
    ctx.fillStyle = COLORS.textMuted;
    ctx.font = '10px monospace';
    ctx.fillText(ember.label, ember.x, ember.y - ember.radius - 9);
  }
}
function renderNodes(ctx, state, highlightedId) {
  for (const node of state.nodes) {
    const isHot = node.kind === 'hot';
    const isHighlighted = highlightedId === node.id;
    const deltaT = Math.round(getNodeDeltaT(state, node));
    const scale = 1 + node.pulseAnim * 0.16;

    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.scale(scale, scale);

    // Outer copper thermopile ring
    ctx.fillStyle = '#1f1c1e';
    ctx.beginPath();
    ctx.arc(0, 0, node.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isHighlighted
      ? '#ffd166'
      : isHot
      ? COLORS.copperBright
      : COLORS.coldCyan;
    ctx.lineWidth = isHighlighted ? 3.5 : 2.5;
    ctx.stroke();

    // Inner core
    ctx.fillStyle = isHot ? '#cc521b' : '#256c85';
    ctx.beginPath();
    ctx.arc(0, 0, node.radius - 7, 0, Math.PI * 2);
    ctx.fill();

    // Cooldown ring
    if (node.cooldownTimer > 0) {
      const frac = node.cooldownTimer / 0.85;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, node.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(node.temp)}°`, node.x, node.y + 3);

    ctx.fillStyle = isHighlighted ? '#ffd166' : '#d8c7b8';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(
      isHighlighted ? `[E] ΔT ${deltaT}°` : `${node.id} (Δ${deltaT}°)`,
      node.x,
      node.y + node.radius + 14
    );
  }
}
function renderDoors(ctx, state) {
  const allOpen = state.doors.every((d) => d.unlocked);
  for (const door of state.doors) {
    const frac = Math.min(1, door.power / door.requiredPower);
    const pulse = 1 + door.pulseAnim * 0.14;

    ctx.save();
    ctx.translate(door.x, door.y);
    ctx.scale(pulse, pulse);

    // Heavy iron door housing
    ctx.fillStyle = door.unlocked ? '#1a3827' : '#311c1c';
    ctx.beginPath();
    ctx.arc(0, 0, door.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = door.unlocked ? COLORS.doorPowered : '#703d37';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Power progress arc
    if (!door.unlocked && frac > 0) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, door.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
    }

    // Center lock / open portal swirl
    if (door.unlocked) {
      const glow = 0.55 + 0.35 * Math.sin(state.elapsed * 5);
      ctx.fillStyle =
        door.isExit && allOpen
          ? `rgba(72, 199, 116, ${glow})`
          : 'rgba(72, 199, 116, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, door.radius - 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8b4139';
      ctx.fillRect(-7, -8, 14, 16);
    }
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = door.unlocked ? '#7cf2a2' : '#f5ebe0';
    const statusText = door.unlocked
      ? door.isExit && allOpen
        ? 'ENTER EXIT!'
        : 'POWERED'
      : `${Math.round(door.power)}/${door.requiredPower}⚡`;
    ctx.fillText(statusText, door.x, door.y + door.radius + 15);
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(door.label, door.x, door.y - door.radius - 9);
  }
}
function renderDrafts(ctx, state) {
  // Wall vent telegraphs
  for (const em of state.draftEmitters) {
    ctx.save();
    ctx.fillStyle = em.telegraphing ? '#5ec8e5' : '#3a4652';
    ctx.beginPath();
    ctx.arc(em.x, em.y, 10, 0, Math.PI * 2);
    ctx.fill();

    if (em.telegraphing) {
      const pulse = 14 + Math.sin(state.elapsed * 18) * 5;
      ctx.strokeStyle = 'rgba(124, 196, 217, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(em.x, em.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Active dying charcoal drafts
  for (const dr of state.drafts) {
    ctx.save();
    ctx.translate(dr.x, dr.y);
    ctx.rotate(state.elapsed * (dr.kind === 'eddy' ? 3.5 : 5));

    const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, dr.radius);
    grad.addColorStop(0, 'rgba(176, 224, 238, 0.9)');
    grad.addColorStop(0.5, 'rgba(72, 106, 126, 0.72)');
    grad.addColorStop(1, 'rgba(30, 38, 46, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, dr.radius + 3, 0, Math.PI * 2);
    ctx.fill();

    // Swirling ash arcs
    ctx.strokeStyle = 'rgba(205, 238, 248, 0.75)';
    ctx.lineWidth = 2;
    for (let a = 0; a < 2; a++) {
      const start = a * Math.PI;
      ctx.beginPath();
      ctx.arc(0, 0, dr.radius * 0.62, start, start + Math.PI * 0.68);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function renderPlayer(ctx, state) {
  const { player } = state;
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 0) {
    // Flicker during brief post-hit invulnerability
    ctx.save();
    ctx.globalAlpha = 0.45;
  } else {
    ctx.save();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 11, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(player.walkPhase) * 2;
  const angle = Math.atan2(player.facingY, player.facingX);

  ctx.translate(player.x, player.y + bob);
  ctx.rotate(angle);

  // Brass capacitor backpack (glows with stored charge)
  const capFrac = player.capacitor / player.maxCapacitor;
  ctx.fillStyle = '#3b2b22';
  ctx.fillRect(-15, -9, 9, 18);
  ctx.fillStyle = capFrac > 0.05 ? `rgba(255, 209, 102, ${0.4 + 0.6 * capFrac})` : '#5c4d44';
  ctx.fillRect(-13, -7, 5, Math.max(2, 14 * capFrac));

  // Apprentice leather tunic & shoulders
  ctx.fillStyle = player.dashTimer > 0 ? '#ffd166' : '#8c4427';
  ctx.beginPath();
  ctx.arc(0, 0, player.radius - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = player.harvestFlash > 0 ? '#ffd166' : '#f2c9a0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Hood / visor facing direction
  ctx.fillStyle = '#261b18';
  ctx.beginPath();
  ctx.arc(3, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(7, -3, 2, 0, Math.PI * 2);
  ctx.arc(7, 3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
function renderEffects(ctx, state, input) {
  // Mouse move waypoint indicator
  if (input && input.moveTarget) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(input.moveTarget.x, input.moveTarget.y, 8 + Math.sin(state.elapsed * 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Heat gradient harvest arcs
  for (const arc of state.heatArcs) {
    const alpha = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.strokeStyle = arc.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(arc.x1, arc.y1);
    const mx = (arc.x1 + arc.x2) / 2 + (Math.random() - 0.5) * 14;
    const my = (arc.y1 + arc.y2) / 2 + (Math.random() - 0.5) * 14;
    ctx.quadraticCurveTo(mx, my, arc.x2, arc.y2);
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Floating combat / harvest text
  for (const ft of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}
function renderScene(ctx, state, input = null) {
  ctx.save();
  if (state.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * state.screenShake;
    const sy = (Math.random() - 0.5) * state.screenShake;
    ctx.translate(sx, sy);
  }

  const activeTarget =
    (input && input.hoveredTarget) || state.nearbyTarget || null;
  const activeNode =
    activeTarget && activeTarget.type === 'node' ? activeTarget.entity : null;
  const highlightedId = activeTarget ? activeTarget.entity.id : null;

  renderRoomBackdrop(ctx, state);
  renderConveyors(ctx, state);
  renderThermopileWiring(ctx, state, activeNode);
  renderEmbers(ctx, state);
  renderBellows(ctx, state, highlightedId);
  renderNodes(ctx, state, highlightedId);
  renderDoors(ctx, state);
  renderDrafts(ctx, state);
  renderPlayer(ctx, state);
  renderEffects(ctx, state, input);

  ctx.restore();
}


// --- src/hud.js ---


function drawBar(ctx, x, y, w, h, ratio, fillColor, bgColor = '#251e20') {
  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fillColor;
  ctx.fillRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, Math.max(0, ratio))), h - 2);
  ctx.strokeStyle = '#5c4b44';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);
}
function renderHud(ctx, state) {
  // Top HUD bar
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);
  ctx.strokeStyle = COLORS.hudBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_HEIGHT);
  ctx.lineTo(CANVAS_WIDTH, HUD_HEIGHT);
  ctx.stroke();

  ctx.textBaseline = 'middle';

  // 1. Level Indicator
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`LVL ${state.levelNumber}/${TOTAL_LEVELS}`, 16, 18);
  ctx.fillStyle = COLORS.textMuted;
  ctx.font = '11px monospace';
  ctx.fillText(`${state.elapsed.toFixed(1)}s`, 16, 38);

  // 2. Core Warmth
  const warmthRatio = state.player.warmth / state.player.maxWarmth;
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`WARMTH ${Math.round(state.player.warmth)}%`, 98, 16);
  drawBar(
    ctx,
    98,
    27,
    132,
    14,
    warmthRatio,
    warmthRatio > 0.35 ? '#ff7a33' : '#ef476f'
  );

  // 3. Thermopile Capacitor
  const capRatio = state.player.capacitor / state.player.maxCapacitor;
  ctx.fillStyle = COLORS.textMain;
  ctx.fillText(
    `CAPACITOR ${Math.round(state.player.capacitor)}/${state.player.maxCapacitor}⚡`,
    252,
    16
  );
  drawBar(ctx, 252, 27, 148, 14, capRatio, '#ffd166');

  // 4. 3rd-Activation Conveyor Reversal Meter
  const mod = state.activationCount % THERMOPILE_CONFIG.reversalPeriod;
  const nextIsReversal = mod === THERMOPILE_CONFIG.reversalPeriod - 1;
  ctx.fillStyle = nextIsReversal ? '#7cc4d9' : COLORS.textMain;
  ctx.fillText(
    nextIsReversal ? 'CONVEYOR FLIP: NEXT!' : `FLIP CYCLE: ${mod}/3`,
    426,
    16
  );
  for (let i = 0; i < 3; i++) {
    const rx = 440 + i * 28;
    const ry = 35;
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < mod ? (nextIsReversal ? '#7cc4d9' : '#f09a52') : '#2c2528';
    ctx.fill();
    ctx.strokeStyle = nextIsReversal ? '#b4ecff' : '#6e5a50';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 5. Auxiliary Doors Powered
  const poweredDoors = state.doors.filter((d) => d.unlocked).length;
  const totalDoors = state.doors.length;
  ctx.fillStyle = poweredDoors === totalDoors ? '#7cf2a2' : COLORS.textMain;
  ctx.fillText(`AUX DOORS: ${poweredDoors}/${totalDoors}`, 596, 16);
  const doorSlotWidth = 152;
  const doorGap = 6;
  const doorBarW = Math.floor((doorSlotWidth - doorGap * (totalDoors - 1)) / totalDoors);
  for (let i = 0; i < totalDoors; i++) {
    const d = state.doors[i];
    const ratio = Math.min(1, d.power / d.requiredPower);
    drawBar(
      ctx,
      596 + i * (doorBarW + doorGap),
      27,
      doorBarW,
      14,
      ratio,
      d.unlocked ? '#48c774' : '#c8733b'
    );
  }

  // 6. Average Ember Hearth Heat & Dash status
  const avgHeat =
    state.embers.reduce((sum, e) => sum + e.heat, 0) /
    Math.max(1, state.embers.length);
  ctx.fillStyle = avgHeat < 25 ? '#ff7b7b' : '#ffcf70';
  ctx.fillText(`HEARTH ${Math.round(avgHeat)}°C`, 770, 16);
  ctx.fillStyle = state.player.dashCooldown > 0 ? COLORS.textMuted : '#a7e8bd';
  ctx.fillText(
    state.player.dashCooldown > 0
      ? `DASH ${state.player.dashCooldown.toFixed(1)}s`
      : 'DASH READY [Shift]',
    770,
    37
  );

  // Floating status banner near top of playfield
  if (state.bannerTimer > 0 && state.bannerMessage && state.screen === 'playing') {
    const alpha = Math.min(1, state.bannerTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    const bw = 640;
    const bx = (CANVAS_WIDTH - bw) / 2;
    const by = HUD_HEIGHT + 8;
    ctx.fillStyle = 'rgba(18, 15, 17, 0.88)';
    ctx.fillRect(bx, by, bw, 26);
    ctx.strokeStyle = '#c8733b';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx, by, bw, 26);
    ctx.fillStyle = '#ffe5b4';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.bannerMessage, CANVAS_WIDTH / 2, by + 13);
    ctx.restore();
  }
}

// --- src/main.js ---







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
const btnLvl3 = document.getElementById('btn-lvl3');
const btnLvl4 = document.getElementById('btn-lvl4');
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
    addStatPill('4 Blacksmith Bellows Rooms');
    addStatPill('Room I: Draft-Free Intro · Rooms II–IV: Escalating Drafts');
    btnPrimary.textContent = 'Enter Room I [Enter]';
    btnSecondary.textContent = 'Jump to Room II';
  } else if (state.screen === 'level_win') {
    const nextLevel = Math.min(TOTAL_LEVELS, state.levelNumber + 1);
    overlayKicker.textContent = `ROOM ${state.levelNumber} CLEARED`;
    overlayTitle.textContent = 'Auxiliary Doors Powered!';
    overlayDesc.textContent = `Room ${state.levelNumber} stabilized. Advance to Room ${nextLevel} of ${TOTAL_LEVELS} with tighter heat gradients and stronger charcoal drafts.`;
    addStatPill(`Time: ${state.elapsed.toFixed(1)}s`);
    addStatPill(`Activations: ${state.activationCount}`);
    addStatPill(`Reversals: ${state.reversalsTriggered}`);
    addStatPill(`Harvested: ${state.totalHarvested}⚡`);
    btnPrimary.textContent = `Enter Room ${nextLevel} [Enter]`;
    btnSecondary.textContent = `Replay Room ${state.levelNumber}`;
  } else if (state.screen === 'game_win') {
    overlayKicker.textContent = 'FORGE MASTERED';
    overlayTitle.textContent = `All ${TOTAL_LEVELS} Bellows Rooms Powered!`;
    overlayDesc.textContent =
      'Every blacksmith bellows room is stabilized and all auxiliary doors are open despite the dying charcoal drafts.';
    addStatPill(`Time: ${state.elapsed.toFixed(1)}s`);
    addStatPill(`Warmth Left: ${Math.round(state.player.warmth)}%`);
    addStatPill(`Reversals: ${state.reversalsTriggered}`);
    addStatPill(`Harvested: ${state.totalHarvested}⚡`);
    btnPrimary.textContent = 'Play Room I Again [Enter]';
    btnSecondary.textContent = `Replay Room ${TOTAL_LEVELS}`;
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
  } else if (action === 'level3') {
    startLevel(3, 'playing');
  } else if (action === 'level4') {
    startLevel(4, 'playing');
  } else if (action === 'confirm') {
    if (state.screen === 'title') startLevel(1, 'playing');
    else if (state.screen === 'level_win') startLevel(Math.min(TOTAL_LEVELS, state.levelNumber + 1), 'playing');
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
  else if (state.screen === 'level_win') startLevel(state.levelNumber, 'playing');
  else if (state.screen === 'game_win') startLevel(TOTAL_LEVELS, 'playing');
  else startLevel(1, 'playing');
});

btnLvl1.addEventListener('click', () => handleShortcut('level1'));
btnLvl2.addEventListener('click', () => handleShortcut('level2'));
btnLvl3.addEventListener('click', () => handleShortcut('level3'));
btnLvl4.addEventListener('click', () => handleShortcut('level4'));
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

})();
