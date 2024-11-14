import type { AuthService } from '@lib/auth/AuthService.js';
import type { Server } from 'node:http';
import { type WebSocket, WebSocketServer } from 'ws';
import { Session } from './Session.js';
import type { EventDispatcher } from '@lib/fw/EventDispatcher.js';

const DEFAULT_PING_INTERVAL = 1000 * 5;

export interface RealtimeServiceOpts {
  authService: AuthService;
  eventDispatcher: EventDispatcher;
  path?: string;
  lastPing?: Date;
  pingInterval?: number;
}

export class RealtimeService {
  private readonly path: string;
  private readonly authService: AuthService;
  private readonly wss: WebSocketServer;
  private readonly eventDispatcher: EventDispatcher;
  private readonly sessions = new WeakMap<WebSocket, Session>();

  constructor(opts: RealtimeServiceOpts) {
    const pingInterval = opts.pingInterval ?? DEFAULT_PING_INTERVAL;

    this.path = opts.path ?? '/websocket';
    this.authService = opts.authService;
    this.eventDispatcher = opts.eventDispatcher;

    this.eventDispatcher.listen((evt) => {
      for (const ws of this.wss.clients) {
        const session = this.sessions.get(ws);
        session?.dispatchEvent(evt);
      }
    });

    this.wss = new WebSocketServer({ noServer: true });
    this.wss.on('connection', (ws) => {
      const session = new Session(ws, this.authService, pingInterval);
      this.sessions.set(ws, session);

      ws.on('message', async (raw: string) => {
        try {
          const message = JSON.parse(raw);
          await session.handle(message);
        } catch (err) {
          console.error('message err', err);
          ws.close();
        }
      });

      ws.on('close', () => {
        console.info('client disconnected');
        session.destroy();
      });
    });
  }

  register(server: Server) {
    server.on('upgrade', (req, socket, head) => {
      if (req.url !== this.path) {
        socket.destroy();
        return;
      }

      this.wss.handleUpgrade(req, socket, head, (ws) => {
        this.wss.emit('connection', ws, req);
      });
    });
  }
}
