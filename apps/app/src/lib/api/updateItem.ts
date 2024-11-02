import type { ApiRequest } from './ApiRequest.js';

export function updateItem(collection: string, key: string, body: object): ApiRequest {
  return {
    method: 'PATCH',
    path: `/items/${collection}/${key}`,
    body,
  };
}
