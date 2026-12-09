import { initSpotlight } from './core/spotlight';

export function initCafe(): void {
  const section = document.querySelector<HTMLElement>('[data-cafe]');
  if (!section) return;
  initSpotlight(section);
}
