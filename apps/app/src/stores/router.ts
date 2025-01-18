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
  '/chgpwd',
  lazy(() => import('../features/auth/ChangePassword.js')),
);

router.route(
  '/test',
  lazy(() => import('../features/common/Test.js')),
);

router.route(
  '/user',
  lazy(() => import('../features/admin/UserList.js')),
);

router.route(
  '/user/-/add',
  lazy(() => import('../features/admin/UserAdd.js')),
);

router.route(
  '/user/:key/edit',
  lazy(() => import('../features/admin/UserAdd.js')),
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

router.route(
  '/vehicle',
  lazy(() => import('../features/admin/VehicleList.js')),
);

router.route(
  '/vehicle/-/add',
  lazy(() => import('../features/admin/VehicleAdd.js')),
);

router.route(
  '/vehicle/:key/edit',
  lazy(() => import('../features/admin/VehicleAdd.js')),
);

router.route(
  '/driver',
  lazy(() => import('../features/admin/DriverList.js')),
);

router.route(
  '/driver/-/add',
  lazy(() => import('../features/admin/DriverAdd.js')),
);

router.route(
  '/driver/:key/edit',
  lazy(() => import('../features/admin/DriverAdd.js')),
);

router.route(
  '/local',
  lazy(() => import('../features/admin/LocalList.js')),
);

router.route(
  '/local/-/add',
  lazy(() => import('../features/admin/LocalAdd.js')),
);

router.route(
  '/local/:key/edit',
  lazy(() => import('../features/admin/LocalAdd.js')),
);

router.route(
  '/checkpoint',
  lazy(() => import('../features/admin/CheckpointList.js')),
);

router.route(
  '/checkpoint/-/add',
  lazy(() => import('../features/admin/CheckpointAdd.js')),
);

router.route(
  '/checkpoint/:key/edit',
  lazy(() => import('../features/admin/CheckpointAdd.js')),
);
