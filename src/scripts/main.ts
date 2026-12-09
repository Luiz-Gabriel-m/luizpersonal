import { initLoader } from './loader';
import { initNavigation } from './navigation';
import { initOffscreenPause } from './visibility';
import { initReveal } from './reveal';
import { initMethodology } from './methodology';
import { initCafe } from './cafe';
import { initHeroVideo } from './hero-video';
import { initScenes } from './scenes';
import { initPlans } from './plans';
import { initFaq } from './faq';
import { initDeferredPixels } from './pixels';

const modules: Array<[string, () => void]> = [
  ['loader', initLoader],
  ['navigation', initNavigation],
  ['scenes', initScenes],
  ['hero-video', initHeroVideo],
  ['offscreen-pause', initOffscreenPause],
  ['reveal', initReveal],
  ['methodology', initMethodology],
  ['cafe', initCafe],
  ['plans', initPlans],
  ['faq', initFaq],
  ['pixels', initDeferredPixels],
];

modules.forEach(([name, init]) => {
  try {
    init();
  } catch {
    if (name === 'loader') document.documentElement.classList.add('is-loaded');
  }
});
