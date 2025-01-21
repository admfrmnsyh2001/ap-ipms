const DIRECTUS_URL = `https://${location.hostname}:8443`;
const DIRECTUS_STATIC_TOKEN = 'EVr8AUmcTJrtc3Z0fcXFI2zGgQE53I5J';
const CENTRAL_URL = `https://${location.hostname}:8443`;
const CENTRAL_FE_URL = `https://${location.hostname}:9443`;

export const config = {
  dev: import.meta.env.DEV,
  baseUrl: '/',
  authDomain: 'ipms.app',
  directusUrl: DIRECTUS_URL,
  centralUrl: CENTRAL_URL,
  centralFeUrl: CENTRAL_FE_URL,
  directusStaticToken: DIRECTUS_STATIC_TOKEN,
};

export async function updateConfig() {
  const resp = await fetch('/config.json');
  const body = await resp.json();
  Object.assign(config, body);
}
