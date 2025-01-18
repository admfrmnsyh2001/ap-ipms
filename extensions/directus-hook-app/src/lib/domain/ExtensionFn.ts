import type { Context } from './Context.js';
import type { Hooks } from './Hooks.js';

export type ExtensionFn = (hooks: Hooks, ctx: Context) => unknown;
