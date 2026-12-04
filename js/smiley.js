export const smileyMarkup =
  '<span class="smiley" role="img" aria-label="Smiling yellow face">' +
  '<span class="smiley-sphere" aria-hidden="true">' +
  '<span class="smiley-face">' +
  '<span class="smiley-eye left"></span>' +
  '<span class="smiley-eye right"></span>' +
  '<span class="smiley-mouth"></span>' +
  '</span>' +
  '</span>' +
  '</span>';

export function attachSmiley(root = document) {
  const els = [...root.querySelectorAll('.smiley')];
  if (!els.length) return () => {};

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const opts = { passive: true, signal: controller.signal };

  const states = els.map((el) => ({
    el,
    hx: 0,
    hy: 0,
    ex: 0,
    ey: 0,
    tx: 0,
    ty: 0,
  }));

  let raf = 0;
  let pointerActive = false;
  let pointerX = 0;
  let pointerY = 0;

  function updateTargets() {
    for (const s of states) {
      if (!pointerActive || motion.matches) {
        s.tx = 0;
        s.ty = 0;
        continue;
      }
      const rect = s.el.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        s.tx = 0;
        s.ty = 0;
        continue;
      }
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = pointerX - cx;
      const dy = pointerY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.5) {
        s.tx = 0;
        s.ty = 0;
        continue;
      }
      const range = Math.max(rect.width * 1.5, Math.min(window.innerWidth, window.innerHeight) * 0.42);
      const strength = Math.tanh(dist / range);
      s.tx = (dx / dist) * strength;
      s.ty = (dy / dist) * strength;
    }
  }

  function applyState(s) {
    const { el, hx, hy, ex, ey } = s;
    const yaw = hx * 26;
    const pitch = -hy * 20;
    const tilt = hx * 4.5 + hx * hy * 4;
    const shiftX = hx * 0.048;
    const shiftY = hy * 0.038;
    const eyeX = ex * 0.036;
    const eyeY = ey * 0.03;
    const lightX = 35 - hx * 7;
    const lightY = 29 - hy * 6;
    const glareX = 32 - hx * 8;
    const glareY = 19 - hy * 7;

    el.style.setProperty('--head-y', `${yaw.toFixed(2)}deg`);
    el.style.setProperty('--head-x', `${pitch.toFixed(2)}deg`);
    el.style.setProperty('--head-z', `${tilt.toFixed(2)}deg`);
    el.style.setProperty('--head-tx', `${shiftX.toFixed(4)}em`);
    el.style.setProperty('--head-ty', `${shiftY.toFixed(4)}em`);
    el.style.setProperty('--eye-tx', `${eyeX.toFixed(4)}em`);
    el.style.setProperty('--eye-ty', `${eyeY.toFixed(4)}em`);
    el.style.setProperty('--light-x', `${lightX.toFixed(2)}%`);
    el.style.setProperty('--light-y', `${lightY.toFixed(2)}%`);
    el.style.setProperty('--glare-x', `${glareX.toFixed(2)}%`);
    el.style.setProperty('--glare-y', `${glareY.toFixed(2)}%`);
  }

  function tick() {
    raf = 0;
    let moving = false;

    for (const s of states) {
      const dhx = s.tx - s.hx;
      const dhy = s.ty - s.hy;
      const dex = s.tx - s.ex;
      const dey = s.ty - s.ey;

      // Eyes react faster than the head turn for natural gaze
      s.hx += dhx * 0.11;
      s.hy += dhy * 0.11;
      s.ex += dex * 0.24;
      s.ey += dey * 0.24;

      if (
        Math.abs(dhx) > 0.001 ||
        Math.abs(dhy) > 0.001 ||
        Math.abs(dex) > 0.001 ||
        Math.abs(dey) > 0.001
      ) {
        moving = true;
      } else {
        s.hx = s.tx;
        s.hy = s.ty;
        s.ex = s.tx;
        s.ey = s.ty;
      }

      applyState(s);
    }

    if (moving) {
      raf = requestAnimationFrame(tick);
    }
  }

  function schedule() {
    updateTargets();
    if (!raf) {
      raf = requestAnimationFrame(tick);
    }
  }

  function onPointerMove(e) {
    if (motion.matches || document.hidden) return;
    if (e.pointerType && !['mouse', 'pen'].includes(e.pointerType)) return;
    pointerActive = true;
    pointerX = e.clientX;
    pointerY = e.clientY;
    schedule();
  }

  function reset() {
    pointerActive = false;
    schedule();
  }

  window.addEventListener('pointermove', onPointerMove, opts);
  window.addEventListener(
    'pointerout',
    (e) => {
      if (!e.relatedTarget) reset();
    },
    opts,
  );
  window.addEventListener('blur', reset, opts);
  window.addEventListener('resize', () => {
    if (pointerActive) schedule();
  }, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) reset();
    },
    opts,
  );
  motion.addEventListener('change', reset, opts);

  return () => {
    controller.abort();
    if (raf) cancelAnimationFrame(raf);
  };
}
