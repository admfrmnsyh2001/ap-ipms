import { Router } from '@lib/router/Router.js';
import { config } from './config.js';
import { title } from '@lib/router/middlewares/title.js';
import { layout } from '@lib/router/middlewares/layout.js';
import { splash } from '@lib/router/middlewares/splash.js';
import { auth } from './auth.js';
import { authenticate } from '@lib/auth/authenticate.js';
import { lazy } from '@lib/router/routes/lazy.js';
import { device } from './device.js';
import { Toast } from '@lib/components/Toast.js';

export const router = new Router({
  base: config.baseUrl,
});

router.use(splash());
router.use(title());
router.use(layout());

router.use(async (ctx, next) => {
  if (!ctx.path.startsWith('/op')) {
    return next();
  }

  try {
    if (ctx.path === '/op' && ctx.query.checkpoint) {
      device.checkpointId = ctx.query.checkpoint;
    }

    await device.initialize();
  } catch (err) {
    Toast.error(err);
  }
  await next();
});

const isOp = location.pathname.startsWith('/op');
router.use(
  authenticate(auth, {
    ignore: (path) => {
      if (path === '/login') return true;
      if (path === '/chgpwd') return true;
      if (path.startsWith('/op/login')) return true;
      if (path === '/op/config') return true;
      if (path.startsWith('/pub/')) return true;
      return false;
    },
    redirectUnauthorized: isOp ? '/op/login' : '/login',
  }),
);

router.route(
  '/',
  lazy(() => import('../features/admin/Home.js')),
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

router.route(
  '/temp',
  lazy(() => import('../features/admin/TempList.js')),
);

router.route(
  '/temp/-/add',
  lazy(() => import('../features/admin/TempAdd.js')),
);

router.route(
  '/temp/:key/edit',
  lazy(() => import('../features/admin/TempAdd.js')),
);

router.route(
  '/reports/summary',
  lazy(() => import('../features/admin/ReportSummary.js')),
);

router.route(
  '/reports/detail',
  lazy(() => import('../features/admin/ReportDetail.js')),
);

router.route(
  '/spv/approval',
  lazy(() => import('../features/admin/ApprovalList.js')),
);

router.route(
  '/temp',
  lazy(() => import('../features/admin/TempList.js')),
);

router.route(
  '/spv/approval/:key/show',
  lazy(() => import('../features/admin/ApprovalShow.js')),
);

router.route(
  '/spv/bypass',
  lazy(() => import('../features/admin/BypassList.js')),
);

router.route(
  '/spv/bypass/:key/edit',
  lazy(() => import('../features/admin/BypassEdit.js')),
);

router.route(
  '/op',
  lazy(() => import('../features/op/Home.js')),
);

router.route(
  '/op/login',
  lazy(() => import('../features/op/Login.js')),
);

router.route(
  '/op/login/pin',
  lazy(() => import('../features/op/LoginPin.js')),
);

router.route(
  '/op/check',
  lazy(() => import('../features/op/CheckVehicle.js')),
);

router.route(
  '/op/check/driver',
  lazy(() => import('../features/op/CheckDriver.js')),
);

router.route(
  '/op/temp',
  lazy(() => import('../features/op/Temp.js')),
);

router.route(
  '/op/wait-approval',
  lazy(() => import('../features/op/WaitApproval.js')),
);
