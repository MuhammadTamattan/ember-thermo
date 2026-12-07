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
