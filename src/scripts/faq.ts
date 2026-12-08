export function initFaq(): void {
  const root = document.querySelector<HTMLElement>('[data-faq]');
  if (!root) return;

  const items = Array.from(root.querySelectorAll<HTMLDetailsElement>('details.faq-item'));
  const nativeExclusive = 'name' in HTMLDetailsElement.prototype;
  if (nativeExclusive) return;

  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });
}
