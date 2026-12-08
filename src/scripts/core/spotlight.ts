export function initSpotlight(root: ParentNode = document): void {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return;

  root.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((card) => {
    const glow = card.querySelector<HTMLElement>('.spotlight');
    if (!glow) return;

    let originX = 0;
    let originY = 0;
    let half = 0;
    let pointerX = 0;
    let pointerY = 0;
    let rafId: number | null = null;

    const paint = (): void => {
      rafId = null;
      glow.style.transform = `translate3d(${pointerX - originX - half}px, ${pointerY - originY - half}px, 0)`;
    };

    card.addEventListener('pointerenter', (event) => {
      const rect = card.getBoundingClientRect();
      originX = rect.left + window.scrollX;
      originY = rect.top + window.scrollY;
      half = glow.offsetWidth / 2;
      pointerX = event.pageX;
      pointerY = event.pageY;
      paint();
      card.classList.add('is-lit');
    });

    card.addEventListener('pointermove', (event) => {
      pointerX = event.pageX;
      pointerY = event.pageY;
      if (rafId === null) rafId = requestAnimationFrame(paint);
    });

    card.addEventListener('pointerleave', () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      card.classList.remove('is-lit');
    });
  });
}
