import type { AuthAdapter } from './AuthAdapter.js';
import type { AuthClaims } from './AuthClaims.js';
import { UnauthorizedError } from './UnauthorizedError.js';

export class Auth {
  private token?: string;
  private exp?: number;
  claims?: AuthClaims;

  constructor(private adapter: AuthAdapter) {}

  async login(username: string, password: string): Promise<void> {
    try {
      const result = await this.adapter.login(username, password);

      this.token = result.token;
      this.exp = result.exp;
      this.claims = await this.adapter.verify(this.token);
      this.persist();
    } catch {
      this.clear();
    }
  }

  async authenticate(): Promise<void> {
    if (this.token === undefined) {
      this.token = localStorage.getItem('auth_token') ?? '';

      if (this.token) {
        try {
          this.claims = await this.adapter.verify(this.token);
        } catch (err) {
          console.error('err', err);
          this.clear();
        }
      }
    }

    if (!this.token) {
      throw new UnauthorizedError();
    }
  }

  async logout(): Promise<void> {
    this.clear();

    if (!this.token) {
      return;
    }

    await this.adapter.logout?.(this.token);
  }

  private persist() {
    if (this.token) {
      localStorage.setItem('auth_token', this.token);
      if (this.exp) {
        localStorage.setItem('auth_exp', this.exp.toString());
      }
      return;
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_exp');
  }

  private clear() {
    this.token = '';
    this.exp = 0;
    this.persist();
  }
}
