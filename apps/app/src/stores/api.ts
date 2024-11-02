import { Api } from '@lib/api/Api.js';
import { config } from './config.js';

export const api = new Api({
  baseUrl: config.apiBaseUrl,
});
