import type { CollectionInfo } from '../Collection.js';
import type { Diff } from '../Diff.js';

export class AddCollection implements Diff {
  readonly type = 'AddCollection';

  constructor(readonly info: CollectionInfo) {}
}
