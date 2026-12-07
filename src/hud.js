import { CANVAS_WIDTH, COLORS, HUD_HEIGHT, THERMOPILE_CONFIG } from './config.js';
import { TOTAL_LEVELS } from './levels.js';

function drawBar(ctx, x, y, w, h, ratio, fillColor, bgColor = '#251e20') {
  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fillColor;
  ctx.fillRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, Math.max(0, ratio))), h - 2);
  ctx.strokeStyle = '#5c4b44';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);
}

export function renderHud(ctx, state) {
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
