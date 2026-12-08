export const TRACKING_SCRIPTS: string[] = [];

const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

export function initDeferredPixels(): void {
  if (!TRACKING_SCRIPTS.length) return;

  let loaded = false;
  const load = (): void => {
    if (loaded) return;
    loaded = true;
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, load));
    TRACKING_SCRIPTS.forEach((src) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.referrerPolicy = 'strict-origin-when-cross-origin';
      document.head.appendChild(script);
    });
  };

  INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, load, { once: true, passive: true }));
}
