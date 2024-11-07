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

export interface AuthConfig {
  secret: string;
  accessTokenTtl?: number;
}

const SECRET = process.env.SECRET;
if (!SECRET) {
  throw new Error('undefined env: SECRET');
}

const auth: AuthConfig = {
  secret: SECRET,
};

const accessTokenTtl = Number(process.env.AUTH_ACCESS_TOKEN_TTL);
if (accessTokenTtl) {
  auth.accessTokenTtl = accessTokenTtl;
}

export const config = {
  port: Number(PORT),
  db,
  auth,
};
