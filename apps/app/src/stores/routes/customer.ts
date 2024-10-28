import { configureRouter } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';

export default configureRouter((router, opts) => {
  router.route(
    '/customer',
    element('x-customer-list', () => import('../../features/quotation/CustomerList.js'), opts),
  );

  router.route(
    '/customer/-/add',
    element('x-customer-add', () => import('../../features/quotation/CustomerAdd.js'), opts),
  );

  router.route(
    '/customer/:id/edit',
    element('x-customer-edit', () => import('../../features/quotation/CustomerEdit.js'), opts),
  );
});
