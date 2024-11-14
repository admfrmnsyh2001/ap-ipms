import type { Auth, AuthClaims, AuthResult } from '@lib/auth/Auth.js';
import type { Api } from './Api.js';
import { authClaims } from './authClaims.js';
import { authLogin } from './authLogin.js';
import { UnauthorizedError } from '@lib/auth/UnauthorizedError.js';

export class ApiAuth implements Auth {
  private _token?: string;
  private _exp?: number;
  private _claims?: AuthClaims;

  get token() {
    return this._token;
  }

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

    this._token = accessToken;
    this._exp = exp;
    this._claims = claims;
    this.persist();

    return {
      token: accessToken,
      claims,
    };
  }

  async authenticate(): Promise<AuthResult> {
    if (this._token === undefined) {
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

        this._token = accessToken;
        this._exp = exp;
        this._claims = claims;
      } catch (err) {
        console.error('err', err);
        this.api.setToken('');
        this._token = '';
        this._exp = 0;
        this._claims = undefined;
        throw new UnauthorizedError();
      }
    }

    if (!this._token || !this._claims) {
      throw new UnauthorizedError();
    }

    // TODO: check expiration

    return {
      token: this._token,
      claims: this._claims,
    };
  }

  async logout(): Promise<void> {
    await Promise.resolve();
    this.api.setToken('');
    this._token = '';
    this._exp = 0;
    this._claims = undefined;
    this.persist();
  }

  private load() {
    const accessToken = localStorage.getItem('auth_token') ?? '';
    const exp = Number(localStorage.getItem('auth_exp')) || 0;
    return { accessToken, exp };
  }

  private persist() {
    if (this._token) {
      localStorage.setItem('auth_token', this._token);
    } else {
      localStorage.removeItem('auth_token');
    }
    if (this._exp) {
      localStorage.setItem('auth_exp', this._exp.toString());
    } else {
      localStorage.removeItem('auth_exp');
    }
  }
}
