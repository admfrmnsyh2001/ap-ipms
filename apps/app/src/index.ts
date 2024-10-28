import { addStyle } from '@lib/style/index.js';
import { config } from '@stores/config.js';
import { i18n } from '@stores/i18n.js';
import { router } from '@stores/router.js';

(async () => {
  await poke();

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

async function poke() {
  const pokeUrl = `${config.directusBaseUrl}/system/poke`;
  try {
    await fetch(pokeUrl);
  } catch {
    location.href = `${pokeUrl}?redirect=${location.href}`;
  }
}
