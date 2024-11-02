import type { Auth } from '@lib/fw/Auth.js';

class AppAuth implements Auth {
  login(username: string, password: string): Promise<void> {
    throw new Error('Method not implemented.');
  }

  logout(): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async authenticate(): Promise<void> {
    console.warn('mock authenticate');
    await Promise.resolve();
  }

  me(): Record<string, unknown> | undefined {
    console.warn('mock me');
    return {};
  }
}

export const auth = new AppAuth();
