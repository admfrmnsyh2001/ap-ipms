import { config } from '@stores/config.js';
import Koa from 'koa';
import http from 'node:http';
import debugModule from 'debug';
import cors from '@koa/cors';
import { db } from '@stores/db.js';
import { schema } from '@stores/schema.js';
import { SqliteInspector } from '@lib/schema/inspectors/SqliteInspector.js';
import { DiffApplier } from '@lib/schema/DiffApplier.js';
import { KnexDiffAdapter } from '@lib/schema/diffAdapters/KnexDiffAdapter.js';
import { crud } from './lib/crud/crud.js';
import { crudService } from '@stores/crudService.js';
import { eventDispatcher } from '@stores/eventDispatcher.js';
import { errorHandler } from './lib/crud/errorHandler.js';

const debug = debugModule('api:-');
debug.enabled = true;

const inspector = new SqliteInspector(db);
const dbSchema = await inspector.inspect(schema.collectionNames);
const diffs = dbSchema.diff(schema);
const applier = new DiffApplier(new KnexDiffAdapter(db));
// console.log('file:', JSON.stringify(schema.toJSON(), null, 2));
// console.log('db:', JSON.stringify(dbSchema.toJSON(), null, 2));
// console.log(diffs);
await applier.apply(diffs);

const app = new Koa();
app.use(cors());
app.use(async (ctx, next) => {
  const startTime = new Date();
  try {
    await next();
  } finally {
    const delta = new Date().getTime() - startTime.getTime();
    debug(ctx.status, ctx.method, ctx.url, `${delta}ms`);
  }
});
app.use(errorHandler());
app.use(crud(crudService));

const server = new http.Server(app.callback());

server.listen(config.port, () => debug(`listening at http://localhost:${config.port}`));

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
