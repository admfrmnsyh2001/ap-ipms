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

// process.on('SIGTERM', () => {
//   console.log('SIGTERM signal received.');
// });

// process.on('SIGINT', () => {
//   console.log('SIGINT signal received.');
// });

const app = new Koa();
app.use(cors());

const server = new http.Server(app.callback());

server.listen(config.port, () => debug(`listening at http://localhost:${config.port}`));
