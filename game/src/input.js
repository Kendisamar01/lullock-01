import { MOTION } from './config.js';

export function createInput(canvas, getScale, onDrag) {
  let left = false;
  let right = false;
  let confirm = false;
  let dragging = false;
  let lastX = 0;

  function direction() {
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  function consumeConfirm() {
    const value = confirm;
    confirm = false;
    return value;
  }

  function onKeyDown(event) {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      left = true;
      event.preventDefault();
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      right = true;
      event.preventDefault();
    }
    confirm = true;
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') left = false;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') right = false;
  }

  function onPointerDown(event) {
    dragging = true;
    lastX = event.clientX;
    confirm = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const scale = getScale() || 1;
    const deltaX = (event.clientX - lastX) / scale;
    lastX = event.clientX;
    onDrag(deltaX * MOTION.dragScale);
  }

  function onPointerUp() {
    dragging = false;
  }

  function releaseAll() {
    left = false;
    right = false;
    dragging = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', releaseAll);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  return { direction, consumeConfirm, releaseAll };
}
