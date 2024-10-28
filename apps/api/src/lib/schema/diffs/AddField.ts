import type { Diff } from '../Diff.js';
import type { FieldInfo } from '../Field.js';

export class AddField implements Diff {
  readonly type = 'AddField';

  constructor(
    readonly collection: string,
    readonly info: FieldInfo,
  ) {}
}
