export const LEVEL_DEFINITIONS = {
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
};

export function getLevelDefinition(levelNumber) {
  return LEVEL_DEFINITIONS[levelNumber] || LEVEL_DEFINITIONS[1];
}
