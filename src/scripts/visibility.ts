export function initOffscreenPause(): void {
  const marquee = document.querySelector<HTMLElement>('[data-marquee]');
  const hero = document.querySelector<HTMLElement>('.hero');

  const state = new Map<Element, boolean>();
  const pausedClass = (el: Element): string => (el === hero ? 'is-offscreen' : 'is-paused');

  const apply = (el: Element, visible: boolean): void => {
    const shouldPause = !visible || document.hidden;
    if (state.get(el) === shouldPause) return;
    state.set(el, shouldPause);
    el.classList.toggle(pausedClass(el), shouldPause);
  };

  const visibleNow = new Map<Element, boolean>();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      visibleNow.set(entry.target, entry.isIntersecting);
      apply(entry.target, entry.isIntersecting);
    });
  });

  [marquee, hero].forEach((el) => {
    if (el) observer.observe(el);
  });

  document.addEventListener('visibilitychange', () => {
    visibleNow.forEach((visible, el) => apply(el, visible));
  });
}
