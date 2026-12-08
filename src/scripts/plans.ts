import { initSpotlight } from './core/spotlight';

export function initPlans(): void {
  const section = document.querySelector<HTMLElement>('[data-plans]');
  if (section) initSpotlight(section);
}
