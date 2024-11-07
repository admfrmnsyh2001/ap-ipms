import Router from 'koa-tree-router';
import type { AuthService } from './AuthService.js';
import { parseBody } from './parseBody.js';
import type { Context } from 'koa';

export function auth(service: AuthService, basePath = '/auth') {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.post('/login', async (ctx) => {
    const body = await parseBody(ctx);
    const result = await service.login(body.username, body.password);
    ctx.status = 200;
    ctx.body = result;
  });

  group.get('/claims', async (ctx) => {
    const token = parseToken(ctx);
    const claims = await service.verify(token);
    ctx.status = 200;
    ctx.body = claims;
  });

  return router.routes();
}

function parseToken(ctx: Context): string {
  const header = ctx.headers.authorization;
  if (!header) {
    return '';
  }
  const matches = /^bearer (.+)$/i.exec(header);
  return matches?.[1] ?? '';
}
