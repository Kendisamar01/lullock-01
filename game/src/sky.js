import { FIELD, MOON, SKY } from './config.js';
import { rgba } from './dimming.js';
import { createRandom } from './random.js';

function makeStars(seed) {
  const random = createRandom(seed);
  const stars = [];
  for (let index = 0; index < SKY.starCount; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: SKY.starTop + random() * (SKY.starBottom - SKY.starTop),
      size: SKY.starSizeMin + random() * (SKY.starSizeMax - SKY.starSizeMin),
      phase: random() * Math.PI * 2,
      brightness: 0.5 + random() * 0.5,
    });
  }
  return stars;
}

export function createSky(seed) {
  const stars = makeStars(seed);

  function drawHills(ctx, palette) {
    for (let layer = 0; layer < SKY.hills.length; layer += 1) {
      const hill = SKY.hills[layer];
      const color = layer === SKY.hills.length - 1 ? palette.hillNear : palette.hillFar;
      ctx.fillStyle = rgba(color, 1 - layer * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, FIELD.height);
      for (let x = 0; x <= FIELD.width; x += SKY.hillStep) {
        const wave = Math.sin((x / hill.wavelength) + hill.phase) * hill.amplitude;
        ctx.lineTo(x, SKY.horizonY + hill.base + wave);
      }
      ctx.lineTo(FIELD.width, FIELD.height);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawMoon(ctx, palette, dim, closeBoost) {
    const glowAlpha = MOON.glowAlpha + (MOON.closeGlowAlpha - MOON.glowAlpha) * closeBoost;
    const glow = ctx.createRadialGradient(MOON.x, MOON.y, 0, MOON.x, MOON.y, MOON.glowRadius);
    glow.addColorStop(0, rgba(palette.moon, glowAlpha));
    glow.addColorStop(0.4, rgba(palette.haze, glowAlpha * 0.35));
    glow.addColorStop(1, rgba(palette.haze, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, MOON.glowRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(palette.moon, SKY.moonDiscAlpha * (1 - dim * 0.12) + closeBoost * 0.12);
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, MOON.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(ctx, palette, dim, time, closeBoost) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, rgba(palette.skyTop, 1));
    sky.addColorStop(0.6, rgba(palette.skyMid, 1));
    sky.addColorStop(1, rgba(palette.skyLow, 1));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    const haze = ctx.createRadialGradient(
      FIELD.width / 2,
      SKY.horizonY,
      0,
      FIELD.width / 2,
      SKY.horizonY,
      SKY.hazeRadius,
    );
    haze.addColorStop(0, rgba(palette.haze, SKY.hazeAlpha * (1 - dim * SKY.hazeFade)));
    haze.addColorStop(1, rgba(palette.haze, 0));
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.fillStyle = rgba(palette.star, SKY.starAlpha);
    for (let index = 0; index < stars.length; index += 1) {
      const star = stars[index];
      const twinkle = Math.sin(time * SKY.twinkleRate + star.phase) * SKY.twinkleAmount;
      ctx.globalAlpha = star.brightness + twinkle;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawMoon(ctx, palette, dim, closeBoost);
    drawHills(ctx, palette);
  }

  return { draw };
}
