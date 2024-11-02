import type { Diff } from '../Diff.js';
import type { Idx } from '../Idx.js';

export class RemoveIndex implements Diff {
  readonly type = 'RemoveIndex';

  constructor(
    readonly collection: string,
    readonly index: Idx,
  ) {}
}
