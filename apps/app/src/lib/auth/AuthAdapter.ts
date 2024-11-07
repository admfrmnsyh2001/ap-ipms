import type { AuthClaims } from './AuthClaims.js';

export interface TokenResult {
  token: string;
  exp?: number;
}

export interface AuthAdapter {
  login(username: string, password: string): Promise<TokenResult>;
  verify(token: string): Promise<AuthClaims>;
  logout?(token: string): Promise<void>;
}
