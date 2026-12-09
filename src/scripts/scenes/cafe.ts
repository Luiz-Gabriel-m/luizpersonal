import { gsap, ScrollTrigger } from '../core/gsap';

export function cafeScene(): void {
  const section = document.querySelector<HTMLElement>('[data-cafe]');
  if (!section) return;

  const q = <T extends Element = HTMLElement>(sel: string): T[] => Array.from(section.querySelectorAll<T>(sel));
  const cup = section.querySelector<HTMLElement>('[data-cafe-cup]');
  const cupBody = q<SVGGElement>('[data-cup-body]');
  const saucer = q<SVGElement>('[data-saucer]');
  const coffee = q<SVGElement>('[data-coffee]');
  const drops = q<SVGElement>('[data-drop]');
  const steam = q<SVGElement>('[data-steam]');
  const pill = q('.cafe__pill');
  const words = q('.cafe__word');
  const lead = q('.cafe__lead');
  const cells = q('.cafe__cell');
  const icons = q('.cafe-pill__tag svg');
  const lines = q('[data-manifesto-line]');
  const actions = q('.cafe__actions .btn');
  const manifesto = q('.cafe__manifesto');

  gsap.set(saucer, { scaleX: 0, transformOrigin: '50% 50%' });
  gsap.set(cupBody, { y: -90, rotation: -14, opacity: 0, transformOrigin: '50% 100%' });
  gsap.set(coffee, { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.set(drops, { y: -70, opacity: 0 });
  gsap.set(steam, { opacity: 0, y: 8 });
  gsap.set([...pill, ...lead], { opacity: 0, y: 24 });
  gsap.set(words, { opacity: 0, yPercent: 80, rotation: 4 });
  gsap.set(cells, { opacity: 0, y: 70, scale: 0.94, rotation: (i: number) => (i % 2 ? 2.5 : -2.5) });
  gsap.set(icons, { scale: 0, rotation: -45 });
  gsap.set(manifesto, { opacity: 0, y: 40 });
  gsap.set(lines, { opacity: 0, x: -28 });
  gsap.set(actions, { opacity: 0, scale: 0.85 });

  const loop = gsap.timeline({ repeat: -1, paused: true });
  steam.forEach((wisp, i) => {
    loop.fromTo(
      wisp,
      { opacity: 0, y: 10, scaleY: 0.7 },
      { opacity: 0.85, y: -4, scaleY: 1, duration: 0.9, ease: 'sine.out', repeat: 1, yoyo: true, repeatDelay: 0.2 },
      i * 0.55,
    );
  });
  if (cup) loop.to(cup, { y: -4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);

  const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  intro
    .to(saucer, { scaleX: 1, duration: 0.5, ease: 'back.out(2)' })
    .to(cupBody, { y: 0, rotation: 0, opacity: 1, duration: 0.8, ease: 'bounce.out' }, '-=0.15')
    .to(drops, { keyframes: [{ opacity: 1, duration: 0.05 }, { y: 18, duration: 0.35, ease: 'power2.in' }, { opacity: 0, duration: 0.05 }], stagger: 0.18 }, '-=0.1')
    .to(coffee, { scaleY: 1, duration: 0.9, ease: 'power2.inOut' }, '-=0.35')
    .add(() => loop.play(), '-=0.3')
    .to(pill, { opacity: 1, y: 0, duration: 0.5 }, '-=0.5')
    .to(words, { opacity: 1, yPercent: 0, rotation: 0, duration: 0.7, stagger: 0.07, ease: 'back.out(1.6)' }, '-=0.3')
    .to(lead, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4');

  ScrollTrigger.create({ trigger: section, start: 'top 72%', once: true, onEnter: () => intro.play() });

  ScrollTrigger.create({
    trigger: section.querySelector('.cafe__grid'),
    start: 'top 80%',
    once: true,
    onEnter: () => {
      gsap
        .timeline({ defaults: { ease: 'back.out(1.4)' } })
        .to(cells, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.8, stagger: { each: 0.1, grid: 'auto', from: 'start' } })
        .to(icons, { scale: 1, rotation: 0, duration: 0.5, stagger: 0.08, ease: 'back.out(3)' }, '-=0.6');
    },
  });

  ScrollTrigger.create({
    trigger: manifesto[0],
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .to(manifesto, { opacity: 1, y: 0, duration: 0.6 })
        .to(lines, { opacity: 1, x: 0, duration: 0.55, stagger: 0.22 }, '-=0.2')
        .to(actions, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, '-=0.2');
    },
  });

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      if (!intro.progress()) return;
      if (self.isActive) loop.play();
      else loop.pause();
    },
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) loop.pause();
    else if (intro.progress() > 0.5) loop.play();
  });
}
