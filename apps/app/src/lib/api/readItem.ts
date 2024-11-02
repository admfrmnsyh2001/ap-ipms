import type { ApiRequest } from './ApiRequest.js';

export function readItem(collection: string, key: string): ApiRequest {
  return {
    method: 'GET',
    path: `/items/${collection}/${key}`,
  };
}
