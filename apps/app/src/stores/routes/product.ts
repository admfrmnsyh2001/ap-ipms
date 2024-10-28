import { configureRouter } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';

export default configureRouter((router, opts) => {
  router.route(
    '/product',
    element('x-product-list', () => import('../../features/quotation/ProductList.js'), opts),
  );

  router.route(
    '/product/-/add',
    element('x-product-add', () => import('../../features/quotation/ProductAdd.js'), opts),
  );

  router.route(
    '/product/:id/edit',
    element('x-product-edit', () => import('../../features/quotation/ProductEdit.js'), opts),
  );
});
