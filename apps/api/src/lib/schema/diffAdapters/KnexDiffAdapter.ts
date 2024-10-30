import type knex from 'knex';
import type { DiffAdapter } from '../DiffApplier.js';
import type { Field } from '../Field.js';
import type { AddCollection } from '../diffs/AddCollection.js';
import type { AddField } from '../diffs/AddField.js';
import type { AddIndex } from '../diffs/AddIndex.js';
import type { AlterField } from '../diffs/AlterField.js';
import type { RemoveCollection } from '../diffs/RemoveCollection.js';
import type { RemoveField } from '../diffs/RemoveField.js';
import type { RemoveIndex } from '../diffs/RemoveIndex.js';
import type { SchemaIndex } from '../SchemaIndex.js';
import type { AlterRelation } from '../diffs/AlterRelation.js';
import type { Relation } from '../Relation.js';

export class KnexDiffAdapter implements DiffAdapter {
  constructor(private readonly db: knex.Knex) {}

  async applyAddCollection(diff: AddCollection): Promise<void> {
    await this.db.schema.createTable(diff.collection.name, (table) => {
      for (const name of diff.collection.fieldNames) {
        const field = diff.collection.field(name);
        this.buildColumn(table, field);

        if (field.relation) {
          this.buildFkey(table, field.name, field.relation);
        }
      }

      for (const name of diff.collection.indexNames) {
        this.buildIndex(table, diff.collection.index(name));
      }
    });
  }

  async applyAddField(diff: AddField): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      this.buildColumn(table, diff.field);
    });
  }

  async applyAddIndex(diff: AddIndex): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      this.buildIndex(table, diff.index);
    });
  }

  async buildIndex(table: knex.Knex.TableBuilder, index: SchemaIndex) {
    if (index.unique) {
      table.unique(index.fields);
      return;
    }
    table.index(index.fields);
  }

  async applyAlterField(diff: AlterField): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      const column = this.buildColumn(table, diff.field);
      column.alter();
    });
  }

  async applyAlterRelation(diff: AlterRelation): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      if (diff.relation) {
        this.buildFkey(table, diff.field, diff.relation);
      } else {
        table.dropForeign(diff.field);
      }
    });
  }

  async applyRemoveCollection(diff: RemoveCollection): Promise<void> {
    await this.db.schema.dropTable(diff.collection);
  }

  async applyRemoveField(diff: RemoveField): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      table.dropColumn(diff.field);
    });
  }

  async applyRemoveIndex(diff: RemoveIndex): Promise<void> {
    await this.db.schema.table(diff.collection, (table) => {
      const index = diff.index;
      if (index.unique) {
        table.dropUnique(index.fields);
      } else {
        table.dropIndex(index.fields);
      }
    });
  }

  buildFkey(table: knex.Knex.TableBuilder, fieldName: string, relation: Relation) {
    table.foreign(fieldName).references(relation.field).inTable(relation.collection);
  }

  buildColumn(table: knex.Knex.TableBuilder, field: Field) {
    if (field.auto === 'increment') {
      return table.bigIncrements(field.name);
    }

    const column = table[field.type](field.name);
    if (field.required) {
      column.notNullable();
    } else {
      column.nullable();
    }
    if (field.primary) {
      column.primary();
    }
    return column;
  }
}
