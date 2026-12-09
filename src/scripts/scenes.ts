export function initScenes(): void {
  import('./scenes/index')
    .then(({ runScenes }) => runScenes())
    .catch(() => undefined);
}
