import { DOOR_CONFIG, PLAYER_CONFIG } from './config.js';
import { dist, stepPlayerMovement } from './physics.js';
import {
  activateThermopileNode,
  pumpBellows,
  stepEmbersAndNodes,
} from './thermopile.js';

export function spawnBurstParticles(state, x, y, color, count = 10, speed = 90) {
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
export function reverseAdjacentConveyors(state, node) {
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

export function findNearestInteractable(state) {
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

export function tryActivateNode(state, node) {
  const res = activateThermopileNode(state, node);
  if (res.activated) {
    spawnBurstParticles(state, node.x, node.y, '#ffd166', 12, 110);
    if (res.isReversalPulse) {
      reverseAdjacentConveyors(state, node);
    }
  }
  return res;
}

export function handlePlayerInteract(state, explicitTarget = null) {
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

export function transferToDoor(state, door, maxAmount) {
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

export function areAllDoorsUnlocked(state) {
  return state.doors.every((d) => d.unlocked);
}

export function stepDoors(state, dt) {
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
      state.screen = state.levelNumber === 1 ? 'level_win' : 'game_win';
      state.soundEvents.push('win');
      return;
    }
  }

  if (transferredAny && Math.floor(state.elapsed * 10) !== Math.floor((state.elapsed - dt) * 10)) {
    state.soundEvents.push('doorCharge');
  }
}

export function checkLoseConditions(state) {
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

export function stepConveyors(state, dt) {
  for (const conv of state.conveyors) {
    conv.scrollOffset = (conv.scrollOffset + conv.dir * conv.speed * dt) % 32;
    conv.reverseFlash = Math.max(0, conv.reverseFlash - dt * 1.4);
  }
}

export function stepVisualEffects(state, dt) {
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
export function stepGame(state, input, rawDt) {
  if (state.screen !== 'playing') return state;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsed += dt;

  stepPlayerMovement(state, input, dt);
  stepEmbersAndNodes(state, dt);
  stepConveyors(state, dt);
  stepDoors(state, dt);

  state.nearbyTarget = findNearestInteractable(state);

  if (input.interactPressed && state.screen === 'playing') {
    handlePlayerInteract(state, input.clickedTarget || state.nearbyTarget);
  }

  checkLoseConditions(state);
  stepVisualEffects(state, dt);
  return state;
}
