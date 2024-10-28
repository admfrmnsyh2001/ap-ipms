import type { Knex } from 'knex';
import type { Adapter } from '../Adapter.js';
import { Schema } from '../Schema.js';
import type { CollectionInfo } from '../Collection.js';
import type { FieldInfo } from '../Field.js';
import type { FieldType } from '../FieldType.js';
import type { SchemaIndexInfo } from '../SchemaIndex.js';
import type { RelationConstraint } from '../Relation.js';

interface RawColumn {
  cid: number;
  name: string;
  type: string;
  notnull: 0 | 1;
  hidden: 0 | 1 | 2;
  dflt_value: unknown;
  pk: 0 | 1;
}

interface RawForeignKey {
  table: string;
  from: string;
  to: string;
  on_update: string;
  on_delete: string;
}

export class SqliteAdapter implements Adapter {
  constructor(private readonly db: Knex) {}

  async inspect(includes?: string[]): Promise<Schema> {
    const collections: CollectionInfo[] = [];

    const tableNames = await this.getRawTableNames();
    for (const tableName of tableNames) {
      if (includes && !includes.includes(tableName)) {
        continue;
      }

      const fields: FieldInfo[] = [];

      const foreignKeys = await this.getRawForeignKeys(tableName);

      const columns = await this.getRawColumns(tableName);
      for (const column of columns) {
        const field: FieldInfo = {
          name: column.name,
          type: resolveType(column),
          primary: Boolean(column.pk),
          required: Boolean(column.notnull),
        };

        const fk = foreignKeys.find((fk) => fk.from === column.name);
        if (fk) {
          field.relation = {
            collection: fk.table,
            field: fk.to,
            onDelete: toRelationConstraint(fk.on_delete),
            onUpdate: toRelationConstraint(fk.on_update),
          };
        }

        fields.push(field);
      }

      const collection: CollectionInfo = {
        name: tableName,
        fields,
      };

      const rawIndexes = await this.getIndexes(tableName);
      if (rawIndexes.length) {
        const indexes: SchemaIndexInfo[] = [];
        for (const rawIndex of rawIndexes) {
          indexes.push({
            fields: rawIndex.info.map((i) => i.name),
          });
        }
        collection.indexes = indexes;
      }

      collections.push(collection);
    }

    return new Schema({ collections });
  }

  private async getIndexes(tableName: string) {
    const indexList = await this.db.raw<{ name: string; unique: boolean }[]>('PRAGMA index_list(??)', tableName);

    const indexInfoList = await Promise.all(
      indexList.map((index) =>
        this.db.raw<{ seqno: number; cid: number; name: string }[]>('PRAGMA index_info(??)', index.name),
      ),
    );

    return indexList.map((idx, i) => ({
      ...idx,
      info: indexInfoList[i],
    }));
  }

  private async getRawForeignKeys(tableName: string): Promise<RawForeignKey[]> {
    const foreignKeys = await this.db.raw<RawForeignKey[]>('PRAGMA foreign_key_list(??)', tableName);
    return foreignKeys;
  }

  private async getRawColumns(tableName: string): Promise<RawColumn[]> {
    const columns = await this.db.raw<RawColumn[]>('PRAGMA table_xinfo(??)', tableName);
    return columns;
  }

  private async getRawTableNames(): Promise<string[]> {
    const tables = await this.db
      .select('name', 'sql')
      .from('sqlite_master')
      .where('type', 'table')
      .andWhereRaw(`name NOT LIKE 'sqlite_%'`);

    return tables.map((table) => table.name);
  }
}

const TYPES: Record<string, FieldType> = {
  varchar: 'string',
  integer: 'int',
  bigint: 'int',
  tinyint: 'int',
  text: 'text',
  float: 'float',
  boolean: 'bool',
  date: 'date',
  datetime: 'datetime',
  time: 'time',
  blob: 'blob',
  json: 'json',
  char: 'string',
};

function resolveType(column: RawColumn): FieldType {
  const columnType = column.type.toLowerCase().split('(')[0];
  const resolved = TYPES[columnType];
  if (resolved) {
    return resolved;
  }
  throw new Error(`unresolved type from column type, ${column.type}`);
}

const CONSTRAINTS: Record<string, RelationConstraint> = {
  RESTRICT: 'restrict',
  'SET NULL': 'set-null',
  CASCADE: 'cascade',
  'NO ACTION': 'no-action',
};

function toRelationConstraint(rawConstraint: string): RelationConstraint {
  const constraint = CONSTRAINTS[rawConstraint];
  if (!constraint) {
    throw new Error(`invalid relation constraint, ${rawConstraint}`);
  }
  return constraint;
}
