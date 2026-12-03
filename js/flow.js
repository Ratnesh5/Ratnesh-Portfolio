import { gpuPigment } from './pigment.js';

// Incompressible flow on a coarse grid transports pigment on a finer grid.
// Velocities are in cells/second. Dye channels measure absorption over white.
const palette = [
  [0.02, 0.95, 0.7],
  [0.05, 0.86, 0.01],
  [0.68, 0.94, 0.01],
  [0.97, 0.27, 0.01],
  [0.98, 0.01, 0.28],
  [0.66, 0.01, 0.98],
  [0.01, 0.11, 0.98],
  [0.01, 0.66, 0.98],
];
const limit = (n, min, max) => Math.max(min, Math.min(n, max));
const buffer = (size) => new Float32Array(size);

function grid(width, height, maxSide, cellPixels) {
  const divisor = Math.max(cellPixels, Math.max(width, height) / maxSide);
  return [Math.max(4, Math.ceil(width / divisor)), Math.max(4, Math.ceil(height / divisor))];
}

function fluid(width, height, ctx, gpu) {
  const [w, h] = grid(width, height, gpu ? 200 : 120, 8);
  const [dw, dh] = grid(width, height, gpu ? 1400 : 320, gpu ? 1 : 2);
  const size = w * h;
  let u = buffer(size),
    v = buffer(size),
    nextU = buffer(size),
    nextV = buffer(size);
  let pressure = buffer(size),
    nextPressure = buffer(size);
  const divergence = buffer(size),
    curl = buffer(size);
  let dye, nextDye, image;
  if (gpu) gpu.resize(dw, dh, w, h);
  else {
    ctx.canvas.width = dw;
    ctx.canvas.height = dh;
    dye = buffer(dw * dh * 3);
    nextDye = buffer(dw * dh * 3);
    image = ctx.createImageData(dw, dh);
  }

  function inject(from, to) {
    const dx = to.x - from.x,
      dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    const elapsed = limit((to.time - from.time) / 1000, 1 / 240, 0.09);
    const speed = Math.min(2600, distance / elapsed);
    const radius = limit(Math.min(width, height) * 0.046, 18, 50) * (0.8 + 0.35 * Math.min(1, speed / 1100));
    const steps = Math.max(1, Math.ceil(distance / (radius * 0.35)));
    const length = distance / steps;
    const strength = Math.min(1.2, length / radius);
    const normalX = -dy / distance,
      normalY = dx / distance;
    const momentum = Math.min(speed * 1.05, 1850);
    const targetU = ((dx / distance) * momentum * w) / width,
      targetV = ((dy / distance) * momentum * h) / height;
    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      const x = from.x + dx * f,
        y = from.y + dy * f;
      const phase = (from.time + (to.time - from.time) * f) / 535;
      const hue = Math.floor(phase) % palette.length;
      const blend = phase - Math.floor(phase);
      const a = palette[hue],
        b = palette[(hue + 1) % palette.length];
      const colour = a.map((channel, index) => channel + (b[index] - channel) * blend);
      const rx = (radius * w) / width,
        ry = (radius * h) / height;
      const cx = (x * w) / width,
        cy = (y * h) / height;
      for (let j = Math.max(1, Math.floor(cy - 2 * ry)); j <= Math.min(h - 2, cy + 2 * ry); j++) {
        for (let i = Math.max(1, Math.floor(cx - 2 * rx)); i <= Math.min(w - 2, cx + 2 * rx); i++) {
          const d = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2;
          const push = Math.min(0.92, 2.6 * strength * Math.exp(-1.9 * d));
          const k = j * w + i;
          u[k] += (targetU - u[k]) * push;
          v[k] += (targetV - v[k]) * push;
        }
      }
      const dyeRadius = radius * 0.94;
      const accent = palette[(hue + 2) % palette.length];
      if (gpu) {
        gpu.stamp(
          x / width,
          y / height,
          dyeRadius / width,
          dyeRadius / height,
          normalX,
          normalY,
          colour,
          accent,
          strength,
        );
        continue;
      }
      const brushX = (dyeRadius * dw) / width,
        brushY = (dyeRadius * dh) / height;
      const px = (x * dw) / width,
        py = (y * dh) / height;
      for (let j = Math.max(1, Math.floor(py - 2 * brushY)); j <= Math.min(dh - 2, py + 2 * brushY); j++) {
        for (let i = Math.max(1, Math.floor(px - 2 * brushX)); i <= Math.min(dw - 2, px + 2 * brushX); i++) {
          const ox = (i - px) / brushX,
            oy = (j - py) / brushY;
          const side = ox * normalX + oy * normalY;
          const ink = Math.min(0.96, 2.7 * strength * Math.exp(-1.8 * (ox * ox + oy * oy)));
          // Deposit a translucent wash with a dense leading filament and a
          // neighbouring tint. Advection carries both through the same bend.
          const rim = 0.17 + 0.72 * Math.exp(-58 * (side - 0.45) ** 2);
          const tint = 0.24 * Math.exp(-5 * (side + 0.4) ** 2);
          const k = (j * dw + i) * 3;
          for (let n = 0; n < 3; n++) {
            const pigment = colour[n] * rim + accent[n] * tint;
            dye[k + n] += (pigment - dye[k + n]) * ink;
          }
        }
      }
    }
  }

  function stepVelocity(dt) {
    const damping = Math.exp(-1.9 * dt);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        const sx = limit(x - u[k] * dt, 0.5, w - 1.5),
          sy = limit(y - v[k] * dt, 0.5, h - 1.5);
        const i = Math.floor(sx),
          j = Math.floor(sy),
          a = sx - i,
          b = sy - j,
          t = j * w + i;
        const tl = (1 - a) * (1 - b),
          tr = a * (1 - b),
          bl = (1 - a) * b,
          br = a * b;
        nextU[k] = damping * (u[t] * tl + u[t + 1] * tr + u[t + w] * bl + u[t + w + 1] * br);
        nextV[k] = damping * (v[t] * tl + v[t + 1] * tr + v[t + w] * bl + v[t + w + 1] * br);
      }
    [u, nextU] = [nextU, u];
    [v, nextV] = [nextV, v];
    for (let k = w + 1; k < size - w - 1; k++) curl[k] = 0.5 * (v[k + 1] - v[k - 1] - u[k + w] + u[k - w]);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        const gx = Math.abs(curl[k + 1]) - Math.abs(curl[k - 1]);
        const gy = Math.abs(curl[k + w]) - Math.abs(curl[k - w]);
        const turn = (dt * 1.4 * curl[k]) / (Math.sqrt(gx * gx + gy * gy) + 0.001);
        u[k] += gy * turn;
        v[k] -= gx * turn;
      }
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        divergence[k] = 0.5 * (u[k + 1] - u[k - 1] + v[k + w] - v[k - w]);
      }
    // Project away compression so a moving brush rolls up a pair of vortices.
    for (let pass = 0; pass < 14; pass++) {
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const k = y * w + x;
          nextPressure[k] =
            0.25 * (pressure[k - 1] + pressure[k + 1] + pressure[k - w] + pressure[k + w] - divergence[k]);
        }
      [pressure, nextPressure] = [nextPressure, pressure];
    }
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        u[k] -= 0.5 * (pressure[k + 1] - pressure[k - 1]);
        v[k] -= 0.5 * (pressure[k + w] - pressure[k - w]);
      }
  }

  const vxScale = (w - 1) / (dw - 1),
    vyScale = (h - 1) / (dh - 1);
  const columns = Array.from({ length: dw }, (_, x) => Math.min(x * vxScale, w - 1.001));
  function paint(dt) {
    if (gpu) {
      gpu.paint(u, v, dt);
      return;
    }
    const fade = Math.exp(-0.47 * dt);
    for (let y = 0; y < dh; y++) {
      const gy = Math.min(y * vyScale, h - 1.001),
        row = Math.floor(gy),
        yMix = gy - row;
      for (let x = 0; x < dw; x++) {
        const gx = columns[x],
          col = Math.floor(gx),
          xMix = gx - col,
          k = row * w + col;
        const tl = (1 - xMix) * (1 - yMix),
          tr = xMix * (1 - yMix),
          bl = (1 - xMix) * yMix,
          br = xMix * yMix;
        const vx = u[k] * tl + u[k + 1] * tr + u[k + w] * bl + u[k + w + 1] * br;
        const vy = v[k] * tl + v[k + 1] * tr + v[k + w] * bl + v[k + w + 1] * br;
        const sx = limit(x - (vx * dt) / vxScale, 0, dw - 1.001),
          sy = limit(y - (vy * dt) / vyScale, 0, dh - 1.001);
        const ix = Math.floor(sx),
          iy = Math.floor(sy),
          a = sx - ix,
          b = sy - iy;
        const t = (iy * dw + ix) * 3,
          below = t + dw * 3;
        const i = y * dw + x,
          dest = i * 3;
        const p = (1 - a) * (1 - b) * fade,
          q = a * (1 - b) * fade,
          r = (1 - a) * b * fade,
          s = a * b * fade;
        for (let n = 0; n < 3; n++) {
          nextDye[dest + n] =
            dye[t + n] * p + dye[t + 3 + n] * q + dye[below + n] * r + dye[below + 3 + n] * s;
        }
        const opacity = Math.max(nextDye[dest], nextDye[dest + 1], nextDye[dest + 2]);
        const pixel = i * 4;
        if (opacity < 0.002) {
          image.data[pixel + 3] = 0;
          continue;
        }
        const gain = 255 / opacity;
        image.data[pixel] = 255 - nextDye[dest] * gain;
        image.data[pixel + 1] = 255 - nextDye[dest + 1] * gain;
        image.data[pixel + 2] = 255 - nextDye[dest + 2] * gain;
        image.data[pixel + 3] = 255 * Math.min(1, opacity * 1.38);
      }
    }
    [dye, nextDye] = [nextDye, dye];
    ctx.putImageData(image, 0, 0);
  }
  return { inject, stepVelocity, paint };
}

export function createFlowRenderer(canvas, useGpu = true) {
  const gpu = useGpu ? gpuPigment(canvas) : null;
  const ctx = gpu ? null : canvas.getContext('2d', { alpha: true });
  const schedule =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame.bind(globalThis)
      : (fn) => setTimeout(() => fn(performance.now()), 16);
  const cancel =
    typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame.bind(globalThis) : clearTimeout;
  let state,
    width,
    height,
    frame = 0,
    last = 0,
    lastStroke = 0;
  let strokes = [];
  function clear() {
    cancel(frame);
    frame = 0;
    state = undefined;
    last = 0;
    strokes = [];
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    gpu?.clear();
  }
  function draw(now) {
    frame = 0;
    if (now - lastStroke > 10000) {
      clear();
      return;
    }
    state ??= fluid(width, height, ctx, gpu);
    for (const stroke of strokes) state.inject(stroke.from, stroke.to);
    strokes = [];
    const dt = limit((now - last) / 1000 || 1 / 60, 0.002, 0.042);
    last = now;
    state.stepVelocity(dt);
    state.paint(dt);
    frame = schedule(draw);
  }
  return {
    handle(message) {
      if (message.type === 'resize') {
        clear();
        width = message.width;
        height = message.height;
      } else if (message.type === 'clear') clear();
      else if (message.type === 'stroke' && (ctx || gpu) && width && height) {
        strokes.push(message);
        lastStroke = performance.now();
        if (!frame) {
          last = lastStroke - 1000 / 60;
          frame = schedule(draw);
        }
      }
    },
  };
}
