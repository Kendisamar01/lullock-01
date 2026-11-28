import { AUDIO, PALETTE } from './config.js';

export function clampUnit(value) {
  return Math.max(0, Math.min(1, value));
}

export function mixColor(bright, dark, amount) {
  const t = clampUnit(amount);
  return [
    Math.round(bright[0] + (dark[0] - bright[0]) * t),
    Math.round(bright[1] + (dark[1] - bright[1]) * t),
    Math.round(bright[2] + (dark[2] - bright[2]) * t),
  ];
}

export function rgba(color, alpha) {
  return `rgba(${color[0]},${color[1]},${color[2]},${alpha})`;
}

export function colorText(color) {
  return `rgb(${color[0]},${color[1]},${color[2]})`;
}

export function paletteAt(dim) {
  const palette = {};
  const names = Object.keys(PALETTE.bright);
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index];
    palette[name] = mixColor(PALETTE.bright[name], PALETTE.dark[name], dim);
  }
  return palette;
}

export function volumeAt(dim) {
  const rest = Math.pow(1 - clampUnit(dim), AUDIO.dimFloor);
  return AUDIO.quietLevel + (AUDIO.baseLevel - AUDIO.quietLevel) * rest;
}
