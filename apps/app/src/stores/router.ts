import { element } from '@lib/router/routes/element.js';
import { Router } from '@lib/router/Router.js';
import { config } from './config.js';
import { title } from '@lib/router/middlewares/title.js';
import { layout } from '@lib/router/middlewares/layout.js';
import { splash } from '@lib/router/middlewares/splash.js';
import customerRoutes from './routes/customer.js';
import productRoutes from './routes/product.js';
import quotationRoutes from './routes/quotation.js';
import { auth } from './auth.js';
import { directusClient } from './directusClient.js';
import { directusCrud } from '@lib/fw/directus/crud.js';

export const router = new Router({
  base: config.baseUrl,
});

router.use(splash());
router.use(title());
router.use(layout());

router.use(async (ctx, next) => {
  if (ctx.path === '') {
    return next();
  }

  if (ctx.path === '/login') {
    return next();
  }

  if (ctx.path.startsWith('/pub/')) {
    return next();
  }

  try {
    await auth.authenticate();
    await next();
  } catch {
    router.replace('/login');
  }
});

router.route(
  '/',
  element('x-home', () => import('../features/common/Home.js')),
);

router.route(
  '/login',
  element('x-login', () => import('../features/auth/Login.js')),
);

router.route(
  '/test',
  element('x-test', () => import('../features/common/Test.js')),
);

customerRoutes(router, { client: directusClient });
productRoutes(router, { client: directusClient });
quotationRoutes(router, { client: directusClient });

directusCrud({
  baseUrl: '/paymentTerm',
  collection: 'payment_term',
  router,
  client: directusClient,
});
