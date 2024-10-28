import type { FieldType } from './FieldType.js';
import { Relation, type RelationInfo } from './Relation.js';

export interface FieldInfo {
  name: string;
  type: FieldType;
  primary?: boolean;
  required?: boolean;
  relation?: RelationInfo;
}

export class Field {
  readonly name: string;
  readonly type: FieldType;
  readonly primary: boolean;
  readonly required: boolean;
  readonly relation?: Relation;

  constructor(info: FieldInfo) {
    this.name = info.name;
    this.type = info.type;
    this.primary = info.primary ?? false;
    this.required = info.required ?? false;
    this.relation = info.relation ? new Relation(info.relation) : undefined;
  }

  equals(field: Field): boolean {
    if (this.name !== field.name) return false;
    if (this.type !== field.type) return false;
    if (this.primary !== field.primary) return false;
    if (this.required !== field.required) return false;
    if (this.relation?.hashCode !== field.relation?.hashCode) return false;
    return true;
  }

  info(): FieldInfo {
    return { ...this };
  }
}
