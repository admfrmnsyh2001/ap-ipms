import type { Middleware } from '../Router.js';

const DEFAULT_DELAY = 0;

export function splash(el?: HTMLElement, delay = DEFAULT_DELAY): Middleware {
  const splashEl = el ?? document.getElementById('splashCover') ?? undefined;
  if (!splashEl) {
    throw new Error('no splash cover');
  }

  let firstTime = true;

  return async (ctx, next) => {
    await next();

    if (!ctx.element || !firstTime) {
      return;
    }

    firstTime = false;

    setTimeout(() => splashEl.parentElement?.removeChild(splashEl), delay);
  };
}
