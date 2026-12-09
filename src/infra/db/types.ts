export interface QueryResult<Row> {
  rows: Row[];
}

export interface Queryable {
  query<Row>(sql: string, params?: readonly unknown[]): Promise<QueryResult<Row>>;
}
