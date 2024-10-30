import type { Diff } from '../Diff.js';
import type { Relation } from '../Relation.js';

export class AlterRelation implements Diff {
  readonly type = 'AlterRelation';

  constructor(
    readonly collection: string,
    readonly field: string,
    readonly relation?: Relation,
  ) {}
}
