export interface IdxInfo {
  unique?: boolean;
  fields: string[];
}

export class Idx {
  readonly unique: boolean = false;
  readonly fields: string[] = [];

  get hashCode(): string {
    return `${this.unique ? 'u' : 'i'}_${this.fields.join('_')}`;
  }

  constructor(info: IdxInfo) {
    info.fields.sort((a, b) => a.localeCompare(b));

    this.unique = info.unique ?? false;
    this.fields = info.fields;
  }

  toJSON(): IdxInfo {
    return { ...this };
  }
}
