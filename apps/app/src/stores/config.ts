const BASE_URL = import.meta.env.VITE_BASE_URL || '/';
const AUTH_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN || 'lumbatech.com';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const REALTIME_URL = `${API_BASE_URL.replace('http://', 'ws://').replace('https://', 'wss://')}/websocket`;

export const config = {
  dev: import.meta.env.DEV,
  baseUrl: BASE_URL,
  apiBaseUrl: API_BASE_URL,
  uploadUrl: `${API_BASE_URL}/storage/upload`,
  authDomain: AUTH_DOMAIN,
  realtimeUrl: REALTIME_URL,
};
