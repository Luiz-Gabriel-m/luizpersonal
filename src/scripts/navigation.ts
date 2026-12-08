export function initNavigation(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  if (!header || !nav || !toggle) return;

  const mobileQuery = window.matchMedia('(max-width: 960px)');
  let menuOpen = false;

  let lastY = window.scrollY;
  let scrolled = false;
  let hidden = false;
  let ticking = false;

  const applyScroll = (): void => {
    ticking = false;
    const y = window.scrollY;
    const nextScrolled = y > 24;
    const delta = y - lastY;
    let nextHidden = hidden;
    if (menuOpen || y < 160) nextHidden = false;
    else if (delta > 6) nextHidden = true;
    else if (delta < -6) nextHidden = false;
    lastY = y;

    if (nextScrolled !== scrolled) {
      scrolled = nextScrolled;
      header.classList.toggle('is-scrolled', scrolled);
    }
    if (nextHidden !== hidden) {
      hidden = nextHidden;
      header.classList.toggle('is-hidden', hidden);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyScroll);
      }
    },
    { passive: true },
  );
  applyScroll();

  const setMenu = (open: boolean): void => {
    menuOpen = open;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.documentElement.classList.toggle('no-scroll', open);
    if (open) {
      header.classList.remove('is-hidden');
      hidden = false;
    }
  };

  toggle.addEventListener('click', () => setMenu(!menuOpen));

  nav.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('a') : null;
    if (target && menuOpen) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenu(false);
      toggle.focus();
    }
  });

  mobileQuery.addEventListener('change', (event) => {
    if (!event.matches && menuOpen) setMenu(false);
  });

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const byId = new Map<string, HTMLAnchorElement>();
  links.forEach((link) => {
    const id = link.hash.slice(1);
    if (id) byId.set(id, link);
  });

  let activeLink: HTMLAnchorElement | null = null;
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = byId.get(entry.target.id) ?? null;
        if (link === activeLink) return;
        activeLink?.classList.remove('is-active');
        activeLink = link;
        activeLink?.classList.add('is-active');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );

  document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => sectionObserver.observe(section));
}
