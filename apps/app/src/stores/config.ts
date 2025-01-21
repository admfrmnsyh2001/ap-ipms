const BASE_URL = import.meta.env.VITE_BASE_URL || '/';
const AUTH_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN || 'ipms.app';
const DIRECTUS_URL = import.meta.env.VITE_DIRECTUS_URL || `https://${location.hostname}:8443`;
const DIRECTUS_STATIC_TOKEN = import.meta.env.VITE_DIRECTUS_STATIC_TOKEN || '';
const CENTRAL_URL = import.meta.env.VITE_CENTRAL_URL || `https://${location.hostname}:8443`;
const CENTRAL_FE_URL = import.meta.env.VITE_CENTRAL_FE_URL || `https://${location.hostname}:9443`;

export const config = {
  dev: import.meta.env.DEV,
  baseUrl: BASE_URL,
  authDomain: AUTH_DOMAIN,
  directusUrl: DIRECTUS_URL,
  centralUrl: CENTRAL_URL,
  centralFeUrl: CENTRAL_FE_URL,
  directusStaticToken: DIRECTUS_STATIC_TOKEN,
  // apiBaseUrl: API_BASE_URL,
  // uploadUrl: `${API_BASE_URL}/storage/upload`,
  // realtimeUrl: REALTIME_URL,
};
