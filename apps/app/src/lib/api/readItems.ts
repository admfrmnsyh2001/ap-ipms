import type { Query } from '@lib/fw/Query.js';
import type { ApiRequest } from './ApiRequest.js';

export function readItems(collection: string, query?: Query): ApiRequest {
  const params: string[] = [];
  if (query) {
    if (query.filter) {
      throw new Error('unimplemented read items with filter');
    }

    if (query.fields) {
      params.push(`_fields=${query.fields.join(',')}`);
    }

    if (query.search) {
      params.push(`_search=${query.search}`);
    }

    if (query.sort) {
      params.push(`_sort=${query.sort.join(',')}`);
    }

    if (query.offset) {
      params.push(`_offset=${query.offset}`);
    }

    if (query.limit) {
      params.push(`_limit=${query.limit}`);
    }
  }

  const qs = params.length ? `?${params.join('&')}` : '';

  const path = `/items/${collection}${qs}`;
  return {
    method: 'GET',
    path,
  };
}
