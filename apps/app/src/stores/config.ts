const BASE_URL = import.meta.env.VITE_BASE_URL || '/';
const DIRECTUS_STATIC_TOKEN = import.meta.env.VITE_DIRECTUS_STATIC_TOKEN || '';
const DIRECTUS_PORT = import.meta.env.VITE_DIRECTUS_PORT || location.port;
const DIRECTUS_BASE_URL = `${location.protocol}//${location.hostname}:${DIRECTUS_PORT}`;
const AUTH_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN || 'lumbatech.com';

export const config = {
  dev: import.meta.env.DEV,
  baseUrl: BASE_URL,
  directusStaticToken: DIRECTUS_STATIC_TOKEN,
  directusBaseUrl: DIRECTUS_BASE_URL,
  authDomain: AUTH_DOMAIN,
};
