export interface DbConfig {
  client: string;
  [key: string]: unknown;
}

const PORT = process.env.PORT ?? 3000;

const dbClient = process.env.DB_CLIENT ?? 'sqlite';
const db: DbConfig = {
  client: dbClient,
};

if (dbClient === 'sqlite') {
  db.filename = process.env.DB_FILENAME ?? './database/data.db';
}

export const config = {
  port: Number(PORT),
  db,
};
