import { gsap } from '../core/gsap';
import { LOADER_COMPLETE_EVENT } from '../loader';

export function heroScene(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;
  const lines = hero.querySelectorAll<HTMLElement>('.hero__line');
  const media = hero.querySelector<HTMLElement>('[data-hero-media]');

  if (!document.documentElement.classList.contains('is-loaded')) {
    gsap.set(lines, { yPercent: 70, opacity: 0, skewY: 5 });
    if (media) gsap.set(media, { opacity: 0, scale: 1.12 });

    const play = (): void => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      if (media) tl.to(media, { opacity: 1, scale: 1, duration: 1.8 }, 0);
      tl.to(lines, { yPercent: 0, opacity: 1, skewY: 0, duration: 1.1, stagger: 0.09 }, 0.1);
    };
    window.addEventListener(LOADER_COMPLETE_EVENT, play, { once: true });
  }

  if (media) {
    gsap.to(media, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
  }
}
