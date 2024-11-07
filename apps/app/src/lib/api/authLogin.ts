import type { ApiRequest } from './ApiRequest.js';

export function authLogin(username: string, password: string): ApiRequest {
  return {
    method: 'POST',
    path: '/auth/login',
    body: { username, password },
  };
}
