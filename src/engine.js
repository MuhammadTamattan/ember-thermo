import { DOOR_CONFIG, DRAFT_CONFIG, PLAYFIELD, PLAYER_CONFIG } from './config.js';
import { TOTAL_LEVELS } from './levels.js';
import { clamp, dist, resolveCircleRect, stepPlayerMovement } from './physics.js';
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
      state.screen = state.levelNumber < TOTAL_LEVELS ? 'level_win' : 'game_win';
      state.soundEvents.push('win');
      return;
    }
  }

  if (transferredAny && Math.floor(state.elapsed * 10) !== Math.floor((state.elapsed - dt) * 10)) {
    state.soundEvents.push('doorCharge');
  }
}

export function stepDrafts(state, dt) {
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
