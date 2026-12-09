import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(500, 33);
ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });

export { gsap, ScrollTrigger };
