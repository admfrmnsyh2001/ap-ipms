import type { Auth } from '@lib/auth/Auth.js';
import type { Api } from './Api.js';
import { authClaims } from './authClaims.js';
import { authLogin } from './authLogin.js';
import { UnauthorizedError } from '@lib/auth/UnauthorizedError.js';

export interface TokenClaims {
  token: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  claims: any;
}

export class ApiAuth implements Auth {
  private tokenClaims: TokenClaims | null = null;

  constructor(private readonly api: Api) {
    this.load();
  }

  token() {
    return this.tokenClaims?.token ?? null;
  }

  claims() {
    return this.tokenClaims?.claims ?? null;
  }

  async login(username: string, password: string): Promise<void> {
    const { accessToken } = await this.api.request(authLogin(username, password));
    if (!accessToken) {
      throw new UnauthorizedError();
    }

    this.api.setToken(accessToken);
    const claims = await this.api.request(authClaims());
    if (!claims) {
      throw new UnauthorizedError();
    }

    this.tokenClaims = {
      token: accessToken,
      claims,
    };

    this.persist();
  }

  async authenticate(): Promise<void> {
    if (!this.tokenClaims) {
      throw new UnauthorizedError();
    }

    // TODO: check expiration
  }

  async logout(): Promise<void> {
    await Promise.resolve();
    this.api.setToken('');
    this.tokenClaims = null;
    this.persist();
  }

  private load() {
    try {
      const payload = localStorage.getItem('auth') ?? '';
      const tokenClaims = JSON.parse(payload);
      this.tokenClaims = tokenClaims;
    } catch {
      this.tokenClaims = null;
    }
    this.api.setToken(this.tokenClaims?.token ?? '');
  }

  private persist() {
    this.api.setToken(this.tokenClaims?.token ?? '');
    if (this.tokenClaims) {
      localStorage.setItem('auth', JSON.stringify(this.tokenClaims));
    } else {
      localStorage.removeItem('auth');
    }
  }
}
