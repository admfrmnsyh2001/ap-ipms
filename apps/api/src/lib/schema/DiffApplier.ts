import type { Diff } from './Diff.js';
import { AddCollection } from './diffs/AddCollection.js';
import { AddField } from './diffs/AddField.js';
import { AddIndex } from './diffs/AddIndex.js';
import { AlterField } from './diffs/AlterField.js';
import { AlterRelation } from './diffs/AlterRelation.js';
import { RemoveCollection } from './diffs/RemoveCollection.js';
import { RemoveField } from './diffs/RemoveField.js';
import { RemoveIndex } from './diffs/RemoveIndex.js';

export interface DiffAdapter {
  applyAddCollection(diff: AddCollection): Promise<void>;
  applyAddField(diff: AddField): Promise<void>;
  applyAddIndex(diff: AddIndex): Promise<void>;
  applyAlterField(diff: AlterField): Promise<void>;
  applyAlterRelation(diff: AlterRelation): Promise<void>;
  applyRemoveCollection(diff: RemoveCollection): Promise<void>;
  applyRemoveField(diff: RemoveField): Promise<void>;
  applyRemoveIndex(diff: RemoveIndex): Promise<void>;
}

export class DiffApplier {
  constructor(private readonly adapter: DiffAdapter) {}

  async apply(diffs: Diff[]): Promise<void> {
    for (const diff of diffs) {
      await this.applyDiff(diff);
    }
  }

  private async applyDiff(diff: Diff): Promise<void> {
    if (diff instanceof AddCollection) {
      return this.adapter.applyAddCollection(diff);
    }

    if (diff instanceof AddField) {
      return this.adapter.applyAddField(diff);
    }

    if (diff instanceof AddIndex) {
      return this.adapter.applyAddIndex(diff);
    }

    if (diff instanceof AlterField) {
      return this.adapter.applyAlterField(diff);
    }

    if (diff instanceof AlterRelation) {
      return this.adapter.applyAlterRelation(diff);
    }

    if (diff instanceof RemoveCollection) {
      return this.adapter.applyRemoveCollection(diff);
    }

    if (diff instanceof RemoveField) {
      return this.adapter.applyRemoveField(diff);
    }

    if (diff instanceof RemoveIndex) {
      return this.adapter.applyRemoveIndex(diff);
    }

    throw new Error(`unimplemented differ, ${diff.type}`);
  }
}
