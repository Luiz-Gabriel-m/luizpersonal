import { initSpotlight } from './core/spotlight';

export function initMethodology(): void {
  const section = document.querySelector<HTMLElement>('[data-methodology]');
  if (!section) return;

  initSpotlight(section);

  const steps = section.querySelectorAll<HTMLElement>('[data-step]');
  if (!('IntersectionObserver' in window)) {
    steps.forEach((step) => step.classList.add('is-active'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-active');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -15% 0px', threshold: 0.35 },
  );

  steps.forEach((step) => observer.observe(step));
}
