import { element } from '@lib/router/routes/element.js';
import { Router } from '@lib/router/Router.js';
import { config } from './config.js';
import { title } from '@lib/router/middlewares/title.js';
import { layout } from '@lib/router/middlewares/layout.js';
import { splash } from '@lib/router/middlewares/splash.js';
import { auth } from './auth.js';
import { crud } from './crud.js';
import { authenticate } from '@lib/auth/authenticate.js';

export const router = new Router({
  base: config.baseUrl,
});

router.use(splash());
router.use(title());
router.use(layout());

router.use(authenticate(auth));
router.use((_, next) => {
  console.info(auth.claims());
  return next();
});

router.route(
  '/',
  element('a-home', () => import('../features/common/Home.js')),
);

router.route(
  '/login',
  element('a-login', () => import('../features/auth/Login.js')),
);

router.route(
  '/test',
  element('a-test', () => import('../features/common/Test.js')),
);

router.use(crud.middleware());
