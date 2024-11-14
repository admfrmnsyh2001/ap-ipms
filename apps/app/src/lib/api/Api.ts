import { ApiError } from './ApiError.js';
import type { ApiHeaders, ApiRequest } from './ApiRequest.js';

export interface ApiOpts {
  baseUrl: string;
}

export class Api {
  private _token = '';

  get token() {
    return this._token;
  }

  constructor(private readonly opts: ApiOpts) {}

  setToken(token: string) {
    this._token = token;
  }

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  async request<T = any>(req: ApiRequest): Promise<T> {
    const fetchOptions = {
      ...req,
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthorizationHeaders(),
        ...req.headers,
      },
      body: req.body ? JSON.stringify(req.body) : undefined,
    };

    // console.log('req', fetchOptions);

    const resp = await fetch(this.createUrl(req.path), fetchOptions);
    if (!resp.ok) {
      const status = resp.status;
      const body = await resp.json();
      throw new ApiError(body.message ?? '', status, body);
    }

    const body = await resp.json();
    return body;
  }

  getAuthorizationHeaders(): ApiHeaders | undefined {
    if (this._token) {
      return { Authorization: `Bearer ${this._token}` };
    }
  }

  private createUrl(path: string) {
    return this.opts.baseUrl + path;
  }
}
