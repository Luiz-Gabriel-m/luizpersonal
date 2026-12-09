import { LOADER_COMPLETE_EVENT } from './loader';

interface NetworkInfo {
  saveData?: boolean;
  effectiveType?: string;
}

export function initHeroVideo(): void {
  const video = document.querySelector<HTMLVideoElement>('[data-hero-video]');
  const src = video?.dataset.src;
  if (!video || !src) return;

  const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  const constrained = Boolean(connection?.saveData) || /(^|-)2g$/.test(connection?.effectiveType ?? '');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (constrained || reducedMotion) return;

  let inView = true;
  const sync = (): void => {
    if (!video.src) return;
    if (inView && !document.hidden) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  };

  const start = (): void => {
    video.addEventListener(
      'canplay',
      () => {
        video.classList.add('is-ready');
        sync();
      },
      { once: true },
    );
    video.src = src;
    video.load();
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      sync();
    }).observe(video);
  }
  document.addEventListener('visibilitychange', sync);

  const schedule = (): void => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    if (idle) idle(start, { timeout: 1200 });
    else window.setTimeout(start, 300);
  };

  if (document.documentElement.classList.contains('is-loaded')) schedule();
  else window.addEventListener(LOADER_COMPLETE_EVENT, schedule, { once: true });
}
