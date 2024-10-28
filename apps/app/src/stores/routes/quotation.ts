import { configureRouter } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';

export default configureRouter((router, opts) => {
  router.route(
    '/quotation',
    element('x-quotation-list', () => import('../../features/quotation/QuotationList.js'), opts),
  );

  router.route(
    '/quotation/-/add',
    element('x-quotation-add', () => import('../../features/quotation/QuotationAdd.js'), opts),
  );

  router.route(
    '/quotation/:id/edit',
    element('x-quotation-edit', () => import('../../features/quotation/QuotationEdit.js'), opts),
  );
});
