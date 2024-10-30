import type { Diff } from '../Diff.js';

export class RemoveCollection implements Diff {
  readonly type = 'RemoveCollection';

  constructor(readonly collection: string) {}
}
