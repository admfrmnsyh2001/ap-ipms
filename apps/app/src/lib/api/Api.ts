import { ApiError } from './ApiError.js';
import type { ApiRequest } from './ApiRequest.js';

export interface ApiOpts {
  baseUrl: string;
}

export class Api {
  constructor(private readonly opts: ApiOpts) {}

  async request(req: ApiRequest) {
    const fetchOptions = {
      ...req,
      headers: {
        'Content-Type': 'application/json',
        ...req.headers,
      },
      body: req.body ? JSON.stringify(req.body) : undefined,
    };

    const resp = await fetch(this.createUrl(req.path), fetchOptions);
    if (!resp.ok) {
      const status = resp.status;
      const body = await resp.json();
      throw new ApiError(body.message ?? '', status, body);
    }

    const body = await resp.json();
    return body;
  }

  private createUrl(path: string) {
    return this.opts.baseUrl + path;
  }
}
