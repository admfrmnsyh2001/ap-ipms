import type knex from 'knex';
import type { SchemaInspector } from '../SchemaInspector.js';
import { Schema } from '../Schema.js';
import type { CollectionInfo } from '../Collection.js';
import type { FieldInfo } from '../Field.js';
import type { FieldType } from '../FieldType.js';
import type { SchemaIndexInfo } from '../SchemaIndex.js';
import type { RelationConstraint } from '../Relation.js';

interface RawTable {
  name: string;
  sql: string;
}

interface RawColumn {
  cid: number;
  name: string;
  type: string;
  notnull: 0 | 1;
  hidden: 0 | 1 | 2;
  dflt_value: unknown;
  pk: 0 | 1;
}

interface RawIndex {
  name: string;
  unique: 0 | 1;
  origin: string;
  partial: number;
  columns: string[];
}

interface RawForeignKey {
  table: string;
  from: string;
  to: string;
  on_update: string;
  on_delete: string;
}

export class SqliteInspector implements SchemaInspector {
  constructor(private readonly db: knex.Knex) {}

  async inspect(includes?: string[]): Promise<Schema> {
    const collections: CollectionInfo[] = [];

    const tables = await this.getRawTables();
    for (const table of tables) {
      if (includes && !includes.includes(table.name)) {
        continue;
      }

      const fields: FieldInfo[] = [];

      const foreignKeys = await this.getRawForeignKeys(table.name);

      const columns = await this.getRawColumns(table.name);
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
        name: table.name,
        fields,
      };

      const rawIndexes = await this.getRawIndexes(table.name);
      if (rawIndexes.length) {
        const indexes: SchemaIndexInfo[] = [];
        for (const rawIndex of rawIndexes) {
          indexes.push({
            unique: Boolean(rawIndex.unique),
            fields: rawIndex.columns,
          });
        }
        collection.indexes = indexes;
      }

      collections.push(collection);
    }

    return new Schema({ collections });
  }

  async getRawIndexes(tableName: string) {
    const indexes = await this.db.raw<RawIndex[]>('PRAGMA index_list(??)', tableName);

    await Promise.all(
      indexes.map(async (index) => {
        const infos = await this.db.raw<{ seqno: number; cid: number; name: string }[]>(
          'PRAGMA index_info(??)',
          index.name,
        );
        index.columns = infos.map((info) => info.name);
      }),
    );

    return indexes;
  }

  async getRawForeignKeys(tableName: string): Promise<RawForeignKey[]> {
    const foreignKeys = await this.db.raw<RawForeignKey[]>('PRAGMA foreign_key_list(??)', tableName);
    return foreignKeys;
  }

  async getRawColumns(tableName: string): Promise<RawColumn[]> {
    const columns = await this.db.raw<RawColumn[]>('PRAGMA table_xinfo(??)', tableName);
    return columns;
  }

  async getRawTables(): Promise<RawTable[]> {
    const tables = await this.db
      .select('name', 'sql')
      .from('sqlite_master')
      .where('type', 'table')
      .andWhereRaw(`name NOT LIKE 'sqlite_%'`);

    return tables;
  }

  async getRawTable(name: string): Promise<RawTable> {
    const table = (await this.getRawTables()).find((table) => table.name === name);
    if (!table) {
      throw new Error('table not found');
    }
    return table;
  }
}

const TYPES: Record<string, FieldType> = {
  varchar: 'string',
  integer: 'integer',
  bigint: 'integer',
  tinyint: 'integer',
  text: 'text',
  float: 'float',
  boolean: 'boolean',
  date: 'date',
  datetime: 'datetime',
  time: 'time',
  blob: 'binary',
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
