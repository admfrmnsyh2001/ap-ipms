import type { Diff } from '../Diff.js';

export class RemoveField implements Diff {
  readonly type = 'RemoveField';

  constructor(
    readonly collection: string,
    readonly field: string,
  ) {}
}
