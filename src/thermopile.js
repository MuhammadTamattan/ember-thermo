import { AURA_CONFIG, SCORING_CONFIG, THERMOPILE_CONFIG } from './config.js';
import { clamp, dist } from './physics.js';

export function getNodeDeltaT(state, node) {
  const paired = state.nodes.find((n) => n.id === node.pairedNodeId);
  if (!paired) return 0;
  return Math.abs(node.temp - paired.temp);
}

export function stepEmbersAndNodes(state, dt) {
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

  if (state.comboTimer > 0) {
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0) state.combo = 0;
  }

  applyHearthWarmthAura(state, dt);
}

/**
 * Standing close to a hot cinder hearth slowly restores Core Warmth.
 */
export function applyHearthWarmthAura(state, dt) {
  const { player, embers } = state;
  let nearWarmHearth = false;
  for (const ember of embers) {
    if (
      ember.heat >= AURA_CONFIG.hearthMinHeat &&
      dist(player.x, player.y, ember.x, ember.y) <= AURA_CONFIG.hearthWarmRadius
    ) {
      nearWarmHearth = true;
      break;
    }
  }
  player.warmingAura = nearWarmHearth;
  if (nearWarmHearth && player.warmth > 0 && player.warmth < player.maxWarmth) {
    player.warmth = clamp(
      player.warmth + AURA_CONFIG.warmthRegenPerSec * dt,
      0,
      player.maxWarmth
    );
  }
}

export function activateThermopileNode(state, node) {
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
  state.peakDeltaT = Math.max(state.peakDeltaT, state.lastDeltaT);
  state.lastHarvestGain = gain;
  state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
  state.comboTimer = SCORING_CONFIG.comboWindow;
  const highGradientBonus =
    deltaT >= SCORING_CONFIG.highGradientThreshold
      ? SCORING_CONFIG.highGradientBonus
      : 0;
  const comboBonus = Math.max(0, state.combo - 1) * SCORING_CONFIG.comboStepPoints;
  const pointsEarned =
    gain * SCORING_CONFIG.harvestMultiplier + highGradientBonus + comboBonus;
  state.score += pointsEarned;
  state.player.harvestFlash = 0.35;
  state.soundEvents.push(state.combo >= 3 ? 'combo' : 'harvest');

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

export function pumpBellows(state, bellows) {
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
  state.stokesCount += 1;
  state.score += SCORING_CONFIG.bellowsStokePoints;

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
