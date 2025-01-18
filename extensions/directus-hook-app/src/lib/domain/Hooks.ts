import type { Context } from './Context.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type ActionListenerFn = (meta: any) => void;
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type FilterListenerFn = (payload: any, meta: any, ctx: Context) => void;

export interface Hooks {
  action: (name: string, fn: ActionListenerFn) => void;
  filter: (name: string, fn: FilterListenerFn) => void;
  schedule: (config: string, fn: () => void) => void;
}
