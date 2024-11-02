import { readItems, readMe } from '@directus/sdk';
import type { Auth } from '../fw/Auth.js';
import type { DirectusAuthClient } from '@lib/directus/types.js';

interface EmployeeData {
  id: number;
  name: string;
}

interface AuthData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employee: EmployeeData;
}

export class DirectusAuth implements Auth<AuthData> {
  private data?: AuthData;

  constructor(
    private readonly client: DirectusAuthClient,
    private readonly domain: string,
  ) {}

  async login(username: string, password: string): Promise<void> {
    const email = this.resolveEmail(username);
    await this.client.login(email, password);
    this.data = await this.fetchData();
  }

  private async fetchData() {
    const me = await this.client.request<AuthData>(readMe());
    const [employee] = await this.client.request<EmployeeData[]>(
      readItems('employee', {
        filter: {
          user: { _eq: me.id },
        },
      }),
    );

    return {
      ...me,
      employee,
    };
  }

  private resolveEmail(username: string) {
    return username.includes('@') ? username : `${username}@${this.domain}`;
  }

  async logout(): Promise<void> {
    this.data = undefined;
    await this.client.logout();
  }

  async authenticate(): Promise<void> {
    const token = await this.client.getToken();
    if (!token) {
      throw new Error('unauthenticated');
    }

    this.data = await this.fetchData();
  }

  me(): AuthData | undefined {
    return this.data;
  }
}
