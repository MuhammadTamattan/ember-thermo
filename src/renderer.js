import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  HUD_HEIGHT,
  PLAYFIELD,
  WALL_THICKNESS,
} from './config.js';
import { getNodeDeltaT } from './thermopile.js';

export function renderRoomBackdrop(ctx, state) {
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

export function renderThermopileWiring(ctx, state, activeNode) {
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

export function renderBellows(ctx, state, highlightedId) {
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

export function renderConveyors(ctx, state) {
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

export function renderEmbers(ctx, state) {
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

export function renderNodes(ctx, state, highlightedId) {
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

export function renderDoors(ctx, state) {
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

export function renderDrafts(ctx, state) {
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

export function renderPlayer(ctx, state) {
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

export function renderEffects(ctx, state, input) {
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

export function renderScene(ctx, state, input = null) {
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

