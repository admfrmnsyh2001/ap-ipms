import { config } from '@stores/config.js';
import Koa from 'koa';
import http from 'node:http';
import debugModule from 'debug';
import cors from '@koa/cors';
import { db } from '@stores/db.js';
import { schema } from '@stores/schema.js';
import { crud } from '@lib/crud/crud.js';
import { crudService } from '@stores/crudService.js';
import { errorHandler } from '@lib/middlewares/errorHandler.js';
import { storage } from '@lib/storage/storage.js';
import { storageService } from '@stores/storageService.js';
import { Differ } from '@roh/schema';
import { SqliteInspector } from '@lib/schema-knex/SqliteInspector.js';
import { KnexDiffAdapter } from '@lib/schema-knex/KnexDiffAdapter.js';
import { auth } from '@lib/auth/auth.js';
import { log } from '@lib/middlewares/log.js';
import { authService } from '@stores/authService.js';
import { authenticate } from '@lib/auth/authenticate.js';
import { RealtimeService } from '@lib/realtime/RealtimeService.js';
import { eventDispatcher } from '@stores/eventDispatcher.js';

const debug = debugModule('api:-');
debug.enabled = true;

const inspector = new SqliteInspector(db);
const dbSchema = await inspector.inspect(schema.collectionNames);
const diffs = dbSchema.diff(schema);
const differ = new Differ(new KnexDiffAdapter(db));
// console.log('file:', JSON.stringify(schema.toJSON(), null, 2));
// console.log('db:', JSON.stringify(dbSchema.toJSON(), null, 2));
// console.log(diffs);
await differ.apply(diffs);

const app = new Koa();
app.use(cors());
app.use(log());
app.use(errorHandler());
app.use(auth(authService));
app.use(
  authenticate(authService, (path) => {
    if (path === '/items') {
      return true;
    }

    if (path.startsWith('/pub/')) {
      return true;
    }

    if (path.startsWith('/storage/files/')) {
      return true;
    }

    return false;
  }),
);
app.use(storage(storageService));
app.use(crud(crudService));

const server = new http.Server(app.callback());

server.listen(config.port, () => debug(`listening at http://localhost:${config.port}`));

const rtService = new RealtimeService({ authService, eventDispatcher });
rtService.register(server);

async function gracefulShutdown(timeout = 5000) {
  debug('shutting down gracefully...');

  setTimeout(() => {
    debug('force shutting down...');
    process.exit(1);
  }, timeout);

  await new Promise((resolve) => server.close(resolve));

  process.exit(0);
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
