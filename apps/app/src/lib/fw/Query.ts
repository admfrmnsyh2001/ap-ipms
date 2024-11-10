export interface Query {
  fields?: string[];
  search?: string;
}

export interface QueryResult<T extends object = Record<string, unknown>> {
  items: T[];
  count?: number;
}
