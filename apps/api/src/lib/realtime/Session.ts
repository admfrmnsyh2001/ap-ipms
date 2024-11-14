import type { WebSocket } from 'ws';
import type { Message } from './Message.js';
import type { AuthService } from '@lib/auth/AuthService.js';
import type { DomainEvent } from '@lib/fw/DomainEvent.js';

interface Filter {
  name?: string[];
  collection?: string[];
  key?: string[];
}

class Subscription {
  constructor(
    readonly id: string,
    readonly filter: Filter,
  ) {}

  ok(evt: DomainEvent): boolean {
    if (this.filter.name && !this.filter.name.includes(evt.name)) {
      return false;
    }

    if (this.filter.collection && (!evt.collection || !this.filter.collection.includes(evt.collection))) {
      return false;
    }

    if (this.filter.key && (!evt.key || !this.filter.key.includes(evt.key))) {
      return false;
    }

    return true;
  }
}

export class Session {
  private handshakeT: unknown;
  private pingI: unknown;
  private lastPong = new Date();
  private _token?: string;
  private subscriptions: Subscription[] = [];

  get token(): string {
    if (!this._token) {
      throw new Error('invalid token');
    }

    return this.token;
  }

  constructor(
    private ws: WebSocket,
    private authService: AuthService,
    pingInterval: number,
  ) {
    this.handshakeT = setTimeout(() => ws.close(), 5000);
    this.pingI = setInterval(() => {
      const deltaT = new Date().getTime() - this.lastPong.getTime();
      if (deltaT >= 3 * pingInterval) {
        ws.close();
        return;
      }

      this.send({ type: 'ping' });
    }, pingInterval);
  }

  async handle(message: Message) {
    if (this.handshakeT) {
      clearTimeout(this.handshakeT as number);
      this.handshakeT = undefined;

      if (message.type !== 'connect') {
        throw new Error('invalid message to connect');
      }
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    if (typeof (this as any)[`on_${message.type}`] !== 'function') {
      throw new Error(`message handler not found, ${message.type}`);
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    await (this as any)[`on_${message.type}`](message);
  }

  send(message: Message) {
    this.ws.send(JSON.stringify(message));
  }

  destroy() {
    clearTimeout(this.handshakeT as number);
    clearInterval(this.pingI as number);
  }

  dispatchEvent(evt: DomainEvent) {
    for (const sub of this.subscriptions) {
      if (sub.ok(evt)) {
        this.send({
          type: 'event',
          payload: evt,
          id: sub.id,
        });
      }
    }
  }

  protected async on_connect(message: Message) {
    if (typeof message.payload !== 'string') {
      throw new Error('invalid message token');
    }

    await this.authService.verify(message.payload);
    this._token = message.payload;

    this.send({ type: 'connected' });
    console.info('session connected');
  }

  protected async on_pong(message: Message) {
    await this.authService.verify(message.payload);
    this._token = message.payload;
    this.lastPong = new Date();
  }

  protected async on_subscribe(message: Message) {
    if (!message.id) {
      throw new Error('subscribe must have id');
    }

    this.subscriptions.push(new Subscription(message.id, message.payload));
  }
}
