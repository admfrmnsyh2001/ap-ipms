import type { WebSocketClient } from '@directus/sdk';

type Callback = (v: string) => unknown;

export class FaceRecognizer {
  private unsub?: () => void;

  constructor(
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    private client: WebSocketClient<any>,
    private checkpoint: string,
    private cb: Callback,
  ) {}

  async start() {
    console.warn('face recognizer start');

    this.unsub = this.client.onWebSocket('message', (message) => {
      if (message.type === 'auth' && message.status === 'ok') {
        this.client.subscribe('biostar_event', {
          query: {
            filter: {
              type: 'FaceDetected',
              checkpoint: this.checkpoint,
            },
          },
        });
        return;
      }

      if (message.type !== 'subscription' || message.event !== 'create') {
        return;
      }

      const row = message.data[0];
      this.cb(row.biostar_user);
    });

    await this.client.connect();
  }

  stop() {
    console.warn('face recognizer stop');
    if (this.unsub) {
      this.unsub();
    }
    this.client.disconnect();
  }
}
