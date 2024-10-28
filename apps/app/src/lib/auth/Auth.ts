export interface Auth<TUser = Record<string, unknown>> {
  login(username: string, password: string): Promise<void>;
  logout(): Promise<void>;
  authenticate(): Promise<void>;
  me(): TUser | undefined;
}
