import type { Diff } from '../Diff.js';
import type { Field } from '../Field.js';

export class AlterField implements Diff {
  readonly type = 'AlterField';

  constructor(
    readonly collection: string,
    readonly field: Field,
  ) {}
}
