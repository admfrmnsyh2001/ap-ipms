import type { Router } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';
import { getSchema } from './Schema.js';
import { t } from '@stores/i18n.js';
import type { DirectusRestClient } from './types.js';

interface CrudOpts {
  baseUrl: string;
  collection: string;
  client: DirectusRestClient;
  router: Router;
}

export function directusCrud(opts: CrudOpts) {
  const { router, baseUrl, collection, client } = opts;

  let initialized = false;

  router.use(async (ctx, next) => {
    if (!ctx.path.startsWith(baseUrl)) {
      return next();
    }

    if (initialized) {
      return next();
    }

    initialized = true;

    const schema = await getSchema(client, collection);

    console.info('initializing crud with', schema);

    const routeOpts = {
      baseUrl,
      collection,
      client,
      schema,
    };

    const label = t('$token', collection);

    router.route(
      `${baseUrl}`,
      element('fw-directus-crud-list', () => import('./DirectusCrudList.js'), {
        ...routeOpts,
        pageTitle: t('{} List', label),
      }),
    );

    router.route(
      `${baseUrl}/-/add`,
      element('fw-directus-crud-add', () => import('./DirectusCrudAdd.js'), {
        ...routeOpts,
        pageTitle: t('Add {}', label),
      }),
    );

    router.route(
      `${baseUrl}/:id/edit`,
      element('fw-directus-crud-edit', () => import('./DirectusCrudEdit.js'), {
        ...routeOpts,
        pageTitle: t('Edit {}', label),
      }),
    );

    return next();
  });
}
