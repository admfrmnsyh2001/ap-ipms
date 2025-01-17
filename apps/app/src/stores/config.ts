const BASE_URL = import.meta.env.VITE_BASE_URL || '/';
const AUTH_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN || 'ipms.app';
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
// const REALTIME_URL = `${API_BASE_URL.replace('http://', 'ws://').replace('https://', 'wss://')}/websocket`;
const DIRECTUS_URL = import.meta.env.VITE_DIRECTUS_URL || 'https://localhost:8443';

export const config = {
  dev: import.meta.env.DEV,
  baseUrl: BASE_URL,
  authDomain: AUTH_DOMAIN,
  directusUrl: DIRECTUS_URL,
  // apiBaseUrl: API_BASE_URL,
  // uploadUrl: `${API_BASE_URL}/storage/upload`,
  // realtimeUrl: REALTIME_URL,
};
