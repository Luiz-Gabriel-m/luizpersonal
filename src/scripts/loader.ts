export const LOADER_COMPLETE_EVENT = 'lh:loader-complete';

const MIN_DURATION_MS = 1100;
const FAILSAFE_MS = 4000;

export function initLoader(): void {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('[data-preloader]');
  const countEl = el?.querySelector<HTMLElement>('[data-preloader-count]');
  const barEl = el?.querySelector<HTMLElement>('[data-preloader-bar]');

  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    root.classList.add('is-loaded');
    window.dispatchEvent(new CustomEvent(LOADER_COMPLETE_EVENT));
  };

  if (!el || !countEl || !barEl) {
    finish();
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    countEl.textContent = '100';
    barEl.style.transform = 'scaleX(1)';
    finish();
    return;
  }

  const start = performance.now();
  let target = 0.35;
  let current = 0;
  let lastNow = start;
  let lastShown = -1;
  let rafId: number | null = null;
  let pageReady = false;

  const raiseTarget = (value: number): void => {
    target = Math.max(target, value);
  };

  if (document.readyState !== 'loading') raiseTarget(0.55);
  else document.addEventListener('DOMContentLoaded', () => raiseTarget(0.55), { once: true });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => raiseTarget(0.8)).catch(() => raiseTarget(0.8));
  }

  const onLoad = (): void => {
    pageReady = true;
  };
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad, { once: true });

  const failsafe = window.setTimeout(() => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    countEl.textContent = '100';
    barEl.style.transform = 'scaleX(1)';
    finish();
  }, FAILSAFE_MS);

  const tick = (now: number): void => {
    if (finished) return;
    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.25);
    lastNow = now;

    if (pageReady && now - start >= MIN_DURATION_MS) target = 1;

    current += (target - current) * (1 - Math.exp(-6 * dt));
    if (target === 1 && 1 - current < 0.004) current = 1;

    const shown = Math.round(current * 100);
    if (shown !== lastShown) {
      lastShown = shown;
      countEl.textContent = String(shown);
      barEl.style.transform = `scaleX(${current.toFixed(4)})`;
    }

    if (current >= 1) {
      rafId = null;
      window.clearTimeout(failsafe);
      window.setTimeout(finish, 180);
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !finished && rafId === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });
}
