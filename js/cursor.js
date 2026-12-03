import { createFlowRenderer } from './flow.js';

export function attachCursor(canvas) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  let worker,
    renderer,
    previous,
    disposed = false;

  function bounds() {
    return { width: canvas.clientWidth, height: canvas.clientHeight };
  }
  function deliver(message) {
    if (worker) worker.postMessage(message);
    else renderer?.handle(message);
  }
  function clear() {
    previous = undefined;
    deliver({ type: 'clear' });
  }
  function start() {
    if (worker || renderer) return;
    if (typeof Worker === 'function' && canvas.transferControlToOffscreen) {
      try {
        worker = new Worker(new URL('./flow-worker.js', import.meta.url), { type: 'module' });
        const surface = canvas.transferControlToOffscreen();
        worker.onerror = () => {
          if (disposed) return;
          worker.terminate();
          worker = undefined;
          const replacement = canvas.cloneNode(false);
          canvas.replaceWith(replacement);
          canvas = replacement;
          renderer = createFlowRenderer(canvas, false);
          renderer.handle({ type: 'resize', ...bounds() });
        };
        worker.postMessage({ type: 'init', surface, ...bounds() }, [surface]);
        return;
      } catch {
        worker?.terminate();
        worker = undefined;
      }
    }
    renderer = createFlowRenderer(canvas);
    renderer.handle({ type: 'resize', ...bounds() });
  }
  function move(event) {
    if (motion.matches || document.hidden || !['mouse', 'pen'].includes(event.pointerType)) return;
    const point = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    if (previous && point.time - previous.time < 160 && (point.x !== previous.x || point.y !== previous.y)) {
      start();
      deliver({ type: 'stroke', from: previous, to: point });
    }
    previous = point;
  }
  window.addEventListener('pointermove', move, options);
  window.addEventListener(
    'pointerout',
    (e) => {
      if (!e.relatedTarget) previous = undefined;
    },
    options,
  );
  window.addEventListener(
    'blur',
    () => {
      previous = undefined;
    },
    options,
  );
  window.addEventListener(
    'resize',
    () => {
      previous = undefined;
      deliver({ type: 'resize', ...bounds() });
    },
    options,
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) clear();
    },
    options,
  );
  motion.addEventListener('change', clear, options);
  return () => {
    disposed = true;
    controller.abort();
    worker?.terminate();
    renderer?.handle({ type: 'clear' });
  };
}
