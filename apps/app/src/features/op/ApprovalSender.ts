import { createItem, type WebSocketClient, type RestClient, readItem } from '@directus/sdk';

export interface Approval {
  type: string;
  checkpoint: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  payload: any;
  created_by: string;
}

export class ApprovalSender {
  constructor(
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    private client: RestClient<any> & WebSocketClient<any>,
    private approval: Approval,
  ) {}

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  async send(): Promise<any> {
    const row = await this.client.request(
      createItem('approval', {
        ...this.approval,
        created_at: new Date(),
      }),
    );

    while (true) {
      await sleep(1000);

      const updated = await this.client.request(readItem('approval', row.id));
      if (updated.status) {
        return updated;
      }
    }
  }
}

function sleep(t = 1000) {
  return new Promise((resolve) => setTimeout(resolve, t));
}
