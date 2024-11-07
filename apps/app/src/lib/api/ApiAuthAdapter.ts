import type { AuthAdapter, TokenResult } from '@lib/auth/AuthAdapter.js';
import type { Api } from './Api.js';
import { authClaims } from './authClaims.js';
import { authLogin } from './authLogin.js';
import type { AuthClaims } from '@lib/auth/AuthClaims.js';

export class ApiAuthAdapter implements AuthAdapter {
  constructor(private readonly api: Api) {}

  async login(username: string, password: string): Promise<TokenResult> {
    const { accessToken, exp } = await this.api.request(authLogin(username, password));
    this.api.setToken(accessToken);
    return {
      token: accessToken,
      exp,
    };
  }

  async logout(_: string): Promise<void> {
    await Promise.resolve();
    this.api.setToken('');
  }

  async verify(token: string): Promise<AuthClaims> {
    this.api.setToken(token);
    const result = await this.api.request(authClaims());
    return result;
  }
}
