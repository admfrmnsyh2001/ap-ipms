import type { ApiRequest } from './ApiRequest.js';

export function deleteItem(collection: string, key: string): ApiRequest {
  return {
    method: 'DELETE',
    path: `/items/${collection}/${key}`,
  };
}
