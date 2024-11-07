import type { ApiRequest } from './ApiRequest.js';

export function authClaims(): ApiRequest {
  return {
    method: 'GET',
    path: '/auth/claims',
  };
}
