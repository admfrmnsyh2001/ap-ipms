export type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface ApiHeaders {
  [key: string]: string;
}

export interface ApiRequest {
  method: ApiMethod;
  path: string;
  headers?: ApiHeaders;
  body?: unknown;
}
