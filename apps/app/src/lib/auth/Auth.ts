export interface AuthClaims {
  sub: string;
  [key: string]: unknown;
}

export interface AuthResult {
  token: string;
  claims: AuthClaims;
}

export interface Auth {
  login(username: string, password: string): Promise<AuthResult>;
  authenticate(): Promise<AuthResult>;
  logout(): Promise<void>;
}
