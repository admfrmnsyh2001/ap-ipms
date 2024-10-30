import type { Diff } from '../Diff.js';
import type { SchemaIndex } from '../SchemaIndex.js';

export class AddIndex implements Diff {
  readonly type = 'AddIndex';

  constructor(
    readonly collection: string,
    readonly index: SchemaIndex,
  ) {}
}
