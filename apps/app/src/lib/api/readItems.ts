import type { ApiRequest } from './ApiRequest.js';

export interface Query {
  search?: string;
}

export function readItems(collection: string, query?: Query): ApiRequest {
  const params: string[] = [];
  if (query) {
    if (query.search) {
      params.push(`_search=${query.search}`);
    }
  }

  const qs = params.length ? `?${params.join('&')}` : '';

  const path = `/items/${collection}${qs}`;
  return {
    method: 'GET',
    path,
  };
}
