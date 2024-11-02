export type RelationConstraint = 'restrict' | 'set-null' | 'cascade' | 'no-action';

export interface RelationInfo {
  collection: string;
  field: string;
  onDelete?: RelationConstraint;
  onUpdate?: RelationConstraint;
}

export class Relation {
  readonly collection: string;
  readonly field: string;
  readonly onDelete: RelationConstraint;
  readonly onUpdate: RelationConstraint;

  get hashCode(): string {
    return `${this.collection}.${this.field}.${this.onDelete}.${this.onUpdate}`;
  }

  constructor(info: RelationInfo) {
    this.collection = info.collection;
    this.field = info.field;
    this.onDelete = info.onDelete ?? 'no-action';
    this.onUpdate = info.onUpdate ?? 'no-action';
  }
}
