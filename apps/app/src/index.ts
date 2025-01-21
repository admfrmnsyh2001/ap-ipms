import { addStyle } from '@lib/style/index.js';
import { config } from '@stores/config.js';
import { i18n } from '@stores/i18n.js';

(async () => {
  await bypassHttpsConfirm();

  const styles = (
    await Promise.all([
      import('bootstrap/dist/css/bootstrap.min.css?inline'),
      import('bootstrap-icons/font/bootstrap-icons.min.css?inline'),
      import('./index.css?inline'),
    ])
  ).map((imported) => imported.default);
  addStyle(...styles);

  await i18n.load();
  const { router } = await import('@stores/router.js');
  await router.load();

  await import('./features/common/App.js');
})();

async function bypassHttpsConfirm() {
  const checkUrl = `${config.directusUrl}/ipms/check`;
  try {
    await fetch(checkUrl);
  } catch {
    location.href = `${checkUrl}?redirect=${location.href}`;
  }
}
