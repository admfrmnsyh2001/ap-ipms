import { apiCrud } from '@lib/api/crud/crud.js';
import { addStyle } from '@lib/style/index.js';
import { i18n } from '@stores/i18n.js';
import { router } from '@stores/router.js';

(async () => {
  const styles = (
    await Promise.all([
      import('bootstrap/dist/css/bootstrap.min.css?inline'),
      import('bootstrap-icons/font/bootstrap-icons.min.css?inline'),
      import('./index.css?inline'),
    ])
  ).map((imported) => imported.default);
  addStyle(...styles);

  await i18n.load();
  await router.load();

  await import('./features/common/App.js');
})();
