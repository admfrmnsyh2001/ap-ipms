import { Router } from '@lib/router/Router.js';
import { config } from './config.js';
import { title } from '@lib/router/middlewares/title.js';
import { layout } from '@lib/router/middlewares/layout.js';
import { splash } from '@lib/router/middlewares/splash.js';
import { auth } from './auth.js';
import { authenticate } from '@lib/auth/authenticate.js';
import { lazy } from '@lib/router/routes/lazy.js';

export const router = new Router({
  base: config.baseUrl,
});

router.use(splash());
router.use(title());
router.use(layout());

router.use(authenticate(auth));

router.route(
  '/',
  lazy(() => import('../features/common/Home.js')),
);

router.route(
  '/login',
  lazy(() => import('../features/auth/Login.js')),
);

router.route(
  '/test',
  lazy(() => import('../features/common/Test.js')),
);

router.route(
  '/organization',
  lazy(() => import('../features/admin/OrganizationList.js')),
);

router.route(
  '/organization/-/add',
  lazy(() => import('../features/admin/OrganizationAdd.js')),
);

router.route(
  '/organization/:key/edit',
  lazy(() => import('../features/admin/OrganizationAdd.js')),
);
