import type { Diff } from '../Diff.js';
import type { Idx } from '../Idx.js';

export class AddIndex implements Diff {
  readonly type = 'AddIndex';

  constructor(
    readonly collection: string,
    readonly index: Idx,
  ) {}
}
