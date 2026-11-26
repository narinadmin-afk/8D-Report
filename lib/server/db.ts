import mysql, { type Pool } from "mysql2/promise";

/**
 * Server-only TiDB Cloud connection pool.
 * Never import this module from a client component: the credentials must stay on the server.
 */

interface GlobalWithPool {
  __tidbPool?: Pool;
}

function sslOptions(): { minVersion: "TLSv1.2"; rejectUnauthorized: boolean } | undefined {
  if ((process.env.TIDB_SSL ?? "true").toLowerCase() === "false") return undefined;
  return {
    minVersion: "TLSv1.2",
    rejectUnauthorized: (process.env.TIDB_SSL_VERIFY ?? "true").toLowerCase() !== "false",
  };
}

export function isTiDBConfigured(): boolean {
  return Boolean(process.env.TIDB_HOST && process.env.TIDB_USER && process.env.TIDB_PASSWORD);
}

export function getPool(): Pool {
  if (!isTiDBConfigured()) {
    throw new Error(
      "ยังไม่ได้ตั้งค่าการเชื่อมต่อ TiDB — ใส่ TIDB_HOST, TIDB_USER, TIDB_PASSWORD ใน .env.local",
    );
  }

  const globalForPool = globalThis as unknown as GlobalWithPool;
  if (!globalForPool.__tidbPool) {
    globalForPool.__tidbPool = mysql.createPool({
      host: process.env.TIDB_HOST,
      port: Number(process.env.TIDB_PORT ?? 4000),
      user: process.env.TIDB_USER,
      password: process.env.TIDB_PASSWORD,
      database: process.env.TIDB_DATABASE ?? "8d_report",
      charset: "utf8mb4",
      ssl: sslOptions(),
      waitForConnections: true,
      connectionLimit: 5,
      maxIdle: 5,
      idleTimeout: 60_000,
      enableKeepAlive: true,
      dateStrings: true,
      supportBigNumbers: true,
    });
  }
  return globalForPool.__tidbPool;
}
