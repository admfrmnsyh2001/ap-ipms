import type { Schema } from './Schema.js';

export interface Adapter {
  inspect(includes?: string[]): Promise<Schema>;
}
