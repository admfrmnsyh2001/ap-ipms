import type knex from 'knex';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '@lib/fw/UnauthorizedError.js';

const DEFAULT_ACCESS_TOKEN_TTL = 0; // 60 * 15;

export interface TokenResult {
  accessToken: string;
  exp?: number;
}

export interface AuthClaims {
  [key: string]: unknown;
}

export interface AuthServiceOpts {
  db: knex.Knex;
  secret: string;
  accessTokenTtl?: number;
}

export class AuthService {
  private readonly db: knex.Knex;
  private readonly secret: string;
  private readonly accessTokenTtl: number;

  constructor(opts: AuthServiceOpts) {
    this.db = opts.db;
    this.secret = opts.secret;
    this.accessTokenTtl = opts.accessTokenTtl ?? DEFAULT_ACCESS_TOKEN_TTL;
  }

  async login(username: string, password: string): Promise<TokenResult> {
    const user = await this.db('user').where('username', username).orWhere('email', username).first();
    if (!user) {
      throw new UnauthorizedError();
    }

    const ok = await argon2.verify(user.password, password);
    if (!ok) {
      throw new UnauthorizedError();
    }

    const claims: AuthClaims = {
      sub: user.username,
      role: user.role,
    };

    const exp = this.accessTokenTtl ? Math.floor(Date.now() / 1000) + this.accessTokenTtl : undefined;
    if (exp) {
      claims.exp = exp;
    }

    const accessToken = jwt.sign(claims, this.secret);

    const result: TokenResult = {
      accessToken,
    };
    if (exp) {
      result.exp = exp;
    }

    return result;
  }

  async verify(token: string): Promise<AuthClaims> {
    await Promise.resolve();
    const claims = jwt.verify(token, this.secret);
    return claims as AuthClaims;
  }
}
