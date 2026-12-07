import { PLAYFIELD, PLAYER_CONFIG } from './config.js';

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/**
 * Push a circle out of an axis-aligned rectangle if overlapping.
 */
export function resolveCircleRect(entity, rect) {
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

export function pointInRect(x, y, rect, pad = 0) {
  return (
    x >= rect.x - pad &&
    x <= rect.x + rect.w + pad &&
    y >= rect.y - pad &&
    y <= rect.y + rect.h + pad
  );
}

export function computeConveyorVelocity(player, conveyors) {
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
export function stepPlayerMovement(state, input, dt) {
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
