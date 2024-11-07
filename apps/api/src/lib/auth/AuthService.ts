import type knex from 'knex';
import argon2 from 'argon2';
import { UnauthorizedError } from './UnauthorizedError.js';
import jwt from 'jsonwebtoken';

export interface TokenResult {
  accessToken: string;
  exp: number;
}

export type AuthClaims = Record<string, unknown>;

export interface AuthServiceOpts {
  db: knex.Knex;
  secret: string;
  accessTokenTtl?: number;
}

export class AuthService {
  private db: knex.Knex;
  private secret: string;
  private accessTokenTtl: number;

  constructor(opts: AuthServiceOpts) {
    this.db = opts.db;
    this.secret = opts.secret;
    this.accessTokenTtl = opts.accessTokenTtl ?? 15 * 60;
  }

  async login(username: string, password: string): Promise<TokenResult> {
    const row = await this.db('user').where('username', username).orWhere('email', username).first();
    if (!row) {
      throw new UnauthorizedError();
    }

    const ok = await argon2.verify(row.password, password);
    if (!ok) {
      throw new UnauthorizedError();
    }

    const exp = Math.floor(Date.now() / 1000) + this.accessTokenTtl;

    const claims = {
      sub: row.username,
      exp,
    };

    const accessToken = jwt.sign(claims, this.secret);

    return {
      accessToken,
      exp,
    };
  }

  async verify(token: string): Promise<AuthClaims> {
    await Promise.resolve();
    const claims = jwt.verify(token, this.secret);
    return claims as AuthClaims;
  }
}
