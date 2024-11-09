import type { Auth, AuthClaims, AuthResult } from '@lib/auth/Auth.js';
import type { Api } from './Api.js';
import { authClaims } from './authClaims.js';
import { authLogin } from './authLogin.js';
import { UnauthorizedError } from '@lib/auth/UnauthorizedError.js';

export class ApiAuth implements Auth {
  private accessToken?: string;
  private exp?: number;
  private _claims?: AuthClaims;

  get claims() {
    return this._claims;
  }

  constructor(private readonly api: Api) {}

  async login(username: string, password: string): Promise<AuthResult> {
    const { accessToken, exp } = await this.api.request(authLogin(username, password));
    if (!accessToken) {
      throw new UnauthorizedError();
    }

    this.api.setToken(accessToken);
    const claims = await this.api.request(authClaims());
    if (!claims) {
      throw new UnauthorizedError();
    }

    this.accessToken = accessToken;
    this.exp = exp;
    this._claims = claims;
    this.persist();

    return {
      token: accessToken,
      claims,
    };
  }

  async authenticate(): Promise<AuthResult> {
    if (this.accessToken === undefined) {
      const { accessToken, exp } = this.load();
      if (!accessToken) {
        throw new UnauthorizedError();
      }

      try {
        this.api.setToken(accessToken);
        const claims = await this.api.request<AuthClaims>(authClaims());
        if (!claims) {
          throw new UnauthorizedError();
        }

        this.accessToken = accessToken;
        this.exp = exp;
        this._claims = claims;
      } catch (err) {
        console.error('err', err);
        this.api.setToken('');
        this.accessToken = '';
        this.exp = 0;
        this._claims = undefined;
        throw new UnauthorizedError();
      }
    }

    if (!this.accessToken || !this._claims) {
      throw new UnauthorizedError();
    }

    // TODO: check expiration

    return {
      token: this.accessToken,
      claims: this._claims,
    };
  }

  async logout(): Promise<void> {
    await Promise.resolve();
    this.api.setToken('');
    this.accessToken = '';
    this.exp = 0;
    this._claims = undefined;
    this.persist();
  }

  private load() {
    const accessToken = localStorage.getItem('auth_token') ?? '';
    const exp = Number(localStorage.getItem('auth_exp')) || 0;
    return { accessToken, exp };
  }

  private persist() {
    if (this.accessToken) {
      localStorage.setItem('auth_token', this.accessToken);
    } else {
      localStorage.removeItem('auth_token');
    }
    if (this.exp) {
      localStorage.setItem('auth_exp', this.exp.toString());
    } else {
      localStorage.removeItem('auth_exp');
    }
  }
}
