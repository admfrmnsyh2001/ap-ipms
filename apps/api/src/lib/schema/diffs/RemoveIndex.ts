import type { Diff } from '../Diff.js';
import type { SchemaIndexInfo } from '../SchemaIndex.js';

export class RemoveIndex implements Diff {
  readonly type = 'RemoveIndex';

  constructor(
    readonly collection: string,
    readonly info: SchemaIndexInfo,
  ) {}
}
