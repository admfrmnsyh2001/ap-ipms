import { UnauthorizedError } from '@lib/fw/UnauthorizedError.js';
import type { AuthService } from './AuthService.js';
import type { Context, Middleware } from 'koa';

export type IgnoreCallback = (path: string) => boolean;

const DEFAULT_IGNORE_CALLBACK: IgnoreCallback = (path) => {
  if (path === '/login') return true;
  if (path.startsWith('/pub/')) return true;
  return false;
};

export function authenticate(service: AuthService, ignore: IgnoreCallback = DEFAULT_IGNORE_CALLBACK): Middleware {
  return async (ctx, next) => {
    if (ignore(ctx.path)) {
      await next();
      return;
    }

    try {
      const token = parseToken(ctx);
      ctx.state.claims = await service.verify(token);
    } catch {
      throw new UnauthorizedError();
    }

    await next();
  };
}

function parseToken(ctx: Context): string {
  const header = ctx.headers.authorization;
  if (!header) {
    return '';
  }
  const matches = /^bearer (.+)$/i.exec(header);
  return matches?.[1] ?? '';
}
