import type { FieldType } from './FieldType.js';
import { Relation, type RelationInfo } from './Relation.js';

type AutoStrategy = 'increment';

export interface FieldInfo {
  name: string;
  type: FieldType;
  primary?: boolean;
  required?: boolean;
  relation?: RelationInfo;

  auto?: AutoStrategy;

  private?: boolean;
}

export class Field {
  readonly name: string;
  readonly type: FieldType;
  readonly primary: boolean;
  readonly required: boolean;
  readonly relation?: Relation;

  readonly auto?: AutoStrategy;

  readonly private?: boolean;

  constructor(info: FieldInfo) {
    this.name = info.name;
    this.type = info.type;
    this.primary = info.primary ?? false;
    this.required = this.primary ? true : (info.required ?? false);
    this.relation = info.relation ? new Relation(info.relation) : undefined;
    this.auto = info.auto;

    this.private = info.private ?? false;
  }

  equals(field: Field): boolean {
    if (this.name !== field.name) return false;
    if (this.type !== field.type) return false;
    if (this.primary !== field.primary) return false;
    if (this.required !== field.required) return false;
    return true;
  }

  toJSON(): FieldInfo {
    return { ...this };
  }
}
