import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function createSqliteAdapter(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const raw = new DatabaseSync(dbPath);
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  raw.exec(schema);

  const columns = raw.prepare('PRAGMA table_info(users)').all();
  if (!columns.some((col) => col.name === 'phone')) {
    raw.exec("ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
  }

  return {
    dialect: 'sqlite',
    async get(sql, params = []) {
      return raw.prepare(sql).get(...params);
    },
    async all(sql, params = []) {
      return raw.prepare(sql).all(...params);
    },
    async run(sql, params = []) {
      const info = raw.prepare(sql).run(...params);
      return { lastInsertRowid: Number(info.lastInsertRowid), changes: info.changes };
    },
    async exec(sql) {
      raw.exec(sql);
    },
    async close() {
      raw.close();
    },
  };
}

async function createMysqlAdapter(mysqlConfig) {
  const bootstrap = await mysql.createConnection({
    host: mysqlConfig.host,
    port: mysqlConfig.port,
    user: mysqlConfig.user,
    password: mysqlConfig.password,
    multipleStatements: true,
  });
  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS \`${mysqlConfig.database.replace(/`/g, '')}\``
  );
  await bootstrap.end();

  const pool = mysql.createPool({
    host: mysqlConfig.host,
    port: mysqlConfig.port,
    user: mysqlConfig.user,
    password: mysqlConfig.password,
    database: mysqlConfig.database,
    waitForConnections: true,
    connectionLimit: 10,
    multipleStatements: true,
  });

  const schema = fs.readFileSync(path.join(__dirname, 'schema.mysql.sql'), 'utf8');
  await pool.query(schema);

  return {
    dialect: 'mysql',
    async get(sql, params = []) {
      const [rows] = await pool.execute(sql, params);
      return rows[0];
    },
    async all(sql, params = []) {
      const [rows] = await pool.execute(sql, params);
      return rows;
    },
    async run(sql, params = []) {
      const [result] = await pool.execute(sql, params);
      return {
        lastInsertRowid: Number(result.insertId || 0),
        changes: result.affectedRows || 0,
      };
    },
    async exec(sql) {
      await pool.query(sql);
    },
    async close() {
      await pool.end();
    },
  };
}

/**
 * Initializes either a MySQL pool or a SQLite database adapter.
 * Defaults to SQLite for `:memory:` (isolated tests) or when `client === 'sqlite'`.
 */
export async function createDatabase(options = {}) {
  const client = options.client || (options.dbPath === ':memory:' ? 'sqlite' : 'sqlite');
  if (client === 'mysql') {
    return createMysqlAdapter(options.mysql);
  }
  return createSqliteAdapter(options.dbPath || ':memory:');
}
