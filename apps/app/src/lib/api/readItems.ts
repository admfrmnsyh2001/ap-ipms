import type { ApiRequest } from './ApiRequest.js';

export function readItems(collection: string): ApiRequest {
  return {
    method: 'GET',
    path: `/items/${collection}`,
  };
}
