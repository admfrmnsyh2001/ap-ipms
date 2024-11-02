export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface ApiRequest {
  method: Method;
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
}
