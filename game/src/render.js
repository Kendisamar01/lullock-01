import { BREATH, FIELD, MOTION, PUZZLE, SKY, TYPE, VISUAL } from './config.js';
import { clampUnit, mixColor, paletteAt, rgba } from './dimming.js';
import { closeFade, haloAlpha, breathCue } from './breathing.js';
import { activePiece } from './pieces.js';
import { createSky } from './sky.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_SESSION = 'session';

function annularSector(ctx, x, y, inner, outer, center, halfWidth) {
  ctx.beginPath();
  ctx.arc(x, y, outer, center - halfWidth, center + halfWidth);
  ctx.arc(x, y, inner, center + halfWidth, center - halfWidth, true);
  ctx.closePath();
}

function drawText(ctx, value, x, y, size, color) {
  ctx.font = `${size}px ${TYPE.family}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function drawPuzzleGuides(ctx, state, palette) {
  const x = PUZZLE.centerX;
  const y = PUZZLE.centerY;
  ctx.strokeStyle = rgba(palette.slot, VISUAL.circleAlpha);
  ctx.lineWidth = VISUAL.slotLineWidth;
  for (let index = 0; index < PUZZLE.rings.length; index += 1) {
    const ring = PUZZLE.rings[index];
    ctx.beginPath();
    ctx.arc(x, y, ring.inner, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, ring.outer, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let index = 0; index < state.pieces.length; index += 1) {
    const piece = state.pieces[index];
    annularSector(ctx, x, y, piece.inner, piece.outer, piece.slot, piece.halfWidth);
    ctx.strokeStyle = rgba(palette.slot, VISUAL.slotAlpha);
    ctx.stroke();
  }

  const guided = state.settle ? state.pieces[state.settle.index] : activePiece(state);
  if (!guided || guided.status === 'settled') return;
  annularSector(ctx, x, y, guided.inner, guided.outer, guided.slot, guided.halfWidth);
  ctx.strokeStyle = rgba(palette.active, VISUAL.guideAlpha);
  ctx.stroke();
  const cosine = Math.cos(guided.slot);
  const sine = Math.sin(guided.slot);
  ctx.beginPath();
  ctx.moveTo(x + cosine * (guided.inner - VISUAL.guideInset), y + sine * (guided.inner - VISUAL.guideInset));
  ctx.lineTo(x + cosine * (guided.outer + VISUAL.guideInset), y + sine * (guided.outer + VISUAL.guideInset));
  ctx.stroke();
}

function drawPiece(ctx, piece, palette) {
  const settling = piece.status === 'settling';
  const active = piece.status === 'active';
  let color = palette.ring;
  let alpha = VISUAL.restAlpha;
  if (piece.status === 'settled') {
    color = palette.settled;
    alpha = VISUAL.settledAlpha;
  } else if (settling) {
    const progress = clampUnit(piece.settleTime / MOTION.settleDuration);
    color = mixColor(palette.active, palette.settled, progress);
    alpha = VISUAL.activeAlpha;
  } else if (active) {
    color = palette.active;
    alpha = VISUAL.activeAlpha;
  }

  const glow = active || settling ? VISUAL.activeGlow + piece.glow * VISUAL.activeGlowAlpha : 0;
  ctx.save();
  if (glow > 0) {
    ctx.shadowColor = rgba(palette.active, glow);
    ctx.shadowBlur = VISUAL.glowBlur;
  }
  annularSector(
    ctx,
    PUZZLE.centerX,
    PUZZLE.centerY,
    piece.inner,
    piece.outer,
    piece.slot + piece.offset,
    piece.halfWidth,
  );
  ctx.fillStyle = rgba(color, alpha);
  ctx.fill();
  ctx.lineWidth = VISUAL.ringLineWidth;
  ctx.strokeStyle = rgba(palette.text, VISUAL.edgeAlpha);
  ctx.stroke();
  ctx.restore();
}

function drawPuzzle(ctx, state, palette) {
  drawPuzzleGuides(ctx, state, palette);
  for (let index = 0; index < state.pieces.length; index += 1) drawPiece(ctx, state.pieces[index], palette);
}

function drawBreathing(ctx, state, palette) {
  const cue = breathCue(state.breathTime);
  const fade = state.phase === 'breath' ? 1 : haloAlpha(state.closeTime);
  if (fade <= 0) return;
  const radius = BREATH.haloMin + (BREATH.haloMax - BREATH.haloMin) * cue.expansion;
  const spread = radius + VISUAL.haloBlur;
  const glow = ctx.createRadialGradient(PUZZLE.centerX, PUZZLE.centerY, 0, PUZZLE.centerX, PUZZLE.centerY, spread);
  glow.addColorStop(0, rgba(palette.haze, cue.glow * VISUAL.haloFillAlpha * fade));
  glow.addColorStop(VISUAL.haloInnerStop, rgba(palette.moon, cue.glow * VISUAL.haloFillAlpha * VISUAL.haloInnerStop * fade));
  glow.addColorStop(VISUAL.haloOuterStop, rgba(palette.haze, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(PUZZLE.centerX, PUZZLE.centerY, spread, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(palette.moon, cue.glow * VISUAL.haloStrokeAlpha * fade);
  ctx.lineWidth = VISUAL.haloLineWidth;
  ctx.beginPath();
  ctx.arc(PUZZLE.centerX, PUZZLE.centerY, radius, 0, Math.PI * 2);
  ctx.stroke();
  if (cue.cue !== '') {
    drawText(ctx, cue.cue, PUZZLE.centerX, BREATH.cueY, BREATH.cueSize, rgba(palette.text, fade));
  }
}

function drawClosing(ctx, state, palette) {
  const fade = closeFade(state.closeTime);
  ctx.fillStyle = rgba(palette.veil, fade * VISUAL.closeVeilMax);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (state.phase === 'close' && fade < 1) {
    drawText(
      ctx,
      'sleep well',
      PUZZLE.centerX,
      TYPE.whisperY,
      TYPE.whisperSize,
      rgba(palette.text, VISUAL.whisperAlpha * (1 - fade)),
    );
  }
  if (state.phase === 'done') {
    ctx.fillStyle = rgba(palette.veil, VISUAL.veilAlpha);
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawText(ctx, 'press any key', PUZZLE.centerX, TYPE.doneY, TYPE.doneSize, rgba(palette.muted, VISUAL.doneAlpha));
  }
}

function drawTitle(ctx, palette, sky) {
  sky.draw(ctx, palette, VISUAL.titleDim, 0, 0);
  ctx.fillStyle = rgba(palette.veil, VISUAL.titleVeilAlpha);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawText(ctx, 'Lullock', FIELD.width / 2, TYPE.titleY, TYPE.titleSize, rgba(palette.text, VISUAL.titleLineAlpha));
  drawText(ctx, 'A slow puzzle for the end of the day.', FIELD.width / 2, TYPE.titleLineY, TYPE.titleLineSize, rgba(palette.muted, VISUAL.titleLineAlpha));
  drawText(ctx, 'press any key to begin', FIELD.width / 2, TYPE.titlePromptY, TYPE.titlePromptSize, rgba(palette.text, VISUAL.titlePromptAlpha));
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const sky = createSky(SKY.seed);
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function draw(state, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = rgba(paletteAt(1).veil, 1);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const palette = paletteAt(screen === SCREEN_TITLE ? VISUAL.titleDim : state.dim);
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, palette, sky);
      return;
    }
    const closing = state.phase === 'close' || state.phase === 'done';
    sky.draw(ctx, palette, state.dim, state.time, closing ? 1 : 0);
    drawPuzzle(ctx, state, palette);
    if (state.phase === 'breath' || closing) drawBreathing(ctx, state, palette);
    if (closing) drawClosing(ctx, state, palette);
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    draw,
    scale: () => view.scale,
  };
}
