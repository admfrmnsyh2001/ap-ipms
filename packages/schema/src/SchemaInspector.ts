import type { Schema } from './Schema.js';

export interface SchemaInspector {
  inspect(includes?: string[]): Promise<Schema>;
}
