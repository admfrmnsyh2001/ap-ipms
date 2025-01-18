import type { Context } from './Context.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export async function lookupRepository<T = any>(ctx: Context, collection: string) {
  const schema = await ctx.getSchema();
  return new ctx.services.ItemsService<T>(collection, { schema, knex: ctx.database });
}
