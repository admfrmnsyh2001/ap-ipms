import { addStyle } from '@lib/style/index.js';
import { config, updateConfig } from '@stores/config.js';

(async () => {
  await updateConfig();
  await bypassHttpsConfirm();

  const styles = (
    await Promise.all([
      import('bootstrap/dist/css/bootstrap.min.css?inline'),
      import('bootstrap-icons/font/bootstrap-icons.min.css?inline'),
      import('./index.css?inline'),
    ])
  ).map((imported) => imported.default);
  addStyle(...styles);

  const { i18n } = await import('@stores/i18n.js');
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
