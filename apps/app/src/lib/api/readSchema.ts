import type { ApiRequest } from './ApiRequest.js';

export function readSchema(): ApiRequest {
  return {
    method: 'GET',
    path: '/items',
  };
}
