import type { ApiRequest } from './ApiRequest.js';

export function createItem(collection: string, body: object): ApiRequest {
  return {
    method: 'POST',
    path: `/items/${collection}`,
    body,
  };
}
