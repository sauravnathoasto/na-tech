import mysql from "mysql2/promise";

export async function testDatabase() {
  if (process.env.TEST_MARIADB === "1") {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
    await db.beginTransaction();
    return {
      execute: db.execute.bind(db),
      async end() {
        try {
          await db.rollback();
        } finally {
          await db.end();
        }
      },
    };
  }
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE enquiries (id TEXT PRIMARY KEY, received TEXT, category TEXT, payload TEXT)",
  );
  return {
    execute(sql, params) {
      try {
        return [db.prepare(sql).all(...params)];
      } catch (err) {
        if (err.errcode === 1555) err.code = "ER_DUP_ENTRY";
        throw err;
      }
    },
    end: () => db.close(),
  };
}
