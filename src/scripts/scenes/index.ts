import { gsap } from '../core/gsap';
import { heroScene } from './hero';
import { cafeScene } from './cafe';
import { textScene } from './text';

export function runScenes(): void {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    heroScene();
    cafeScene();
    textScene();
  });
}
