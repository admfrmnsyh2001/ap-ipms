export type Filter = Record<string, unknown>;

export interface Query {
  filter?: Filter;
  offset?: number;
  limit?: number;
}
