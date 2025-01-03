export interface AuthClaims {
  sub: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  [key: string]: any;
}

export interface Auth {
  token(): string | null;
  claims(): AuthClaims | null;
  login(username: string, password: string): Promise<void>;
  authenticate(): Promise<void>;
  logout(): Promise<void>;
}
