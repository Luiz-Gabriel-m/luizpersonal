import { gsap, ScrollTrigger } from '../core/gsap';

const INNER = 'h3, p, li, .btn, .plan__badge, .plan__link, summary';

export function textScene(): void {
  const root = document.documentElement;
  const blocks = gsap.utils
    .toArray<HTMLElement>('main [data-reveal]')
    .filter((el) => !el.closest('.hero') && !el.classList.contains('is-visible'));
  if (!blocks.length) return;

  root.classList.add('gsap-reveal');
  blocks.forEach((el) => el.classList.add('is-visible'));

  const innerOf = (el: HTMLElement): HTMLElement[] =>
    Array.from(el.querySelectorAll<HTMLElement>(INNER)).filter((child) => !child.parentElement?.closest('li, p, .btn'));

  gsap.set(blocks, { opacity: 0, y: 48 });
  blocks.forEach((el) => {
    const inner = innerOf(el);
    if (inner.length) gsap.set(inner, { opacity: 0, y: 18 });
  });

  ScrollTrigger.batch(blocks, {
    start: 'top 88%',
    once: true,
    interval: 0.12,
    batchMax: 6,
    onEnter: (batch) => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 });
      (batch as HTMLElement[]).forEach((el, i) => {
        const inner = innerOf(el);
        if (inner.length) tl.to(inner, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.2 + i * 0.12);
      });
    },
  });
}
