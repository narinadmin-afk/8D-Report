import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { seedReports } from "../lib/mock-data";
import { describeDatabaseError } from "../lib/server/errors";
import { REPORT_UPSERT_SQL, reportRowParams } from "../lib/server/reports-store";

/**
 * สร้างฐานข้อมูล + ตารางของเว็บแอป 8D บน TiDB Cloud แล้วใส่ข้อมูลตัวอย่าง
 *
 *   bun run db:init            # สร้างตาราง + seed ข้อมูลตัวอย่างถ้าตารางว่าง
 *   bun run db:init --no-seed  # สร้างตารางอย่างเดียว
 *
 * อ่านค่าจาก .env.local (Bun โหลดให้อัตโนมัติ): TIDB_HOST, TIDB_PORT, TIDB_USER,
 * TIDB_PASSWORD, TIDB_DATABASE
 */

function env(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(
      `❌ ไม่พบตัวแปร ${name} — คัดลอกจาก TiDB Cloud > Connect ใส่ .env.local แล้วรันใหม่`,
    );
    process.exit(1);
  }
  return value;
}

const database = process.env.TIDB_DATABASE ?? "8d_report";
const seed = !process.argv.includes("--no-seed");

const ssl =
  (process.env.TIDB_SSL ?? "true").toLowerCase() === "false"
    ? undefined
    : {
        minVersion: "TLSv1.2" as const,
        rejectUnauthorized: (process.env.TIDB_SSL_VERIFY ?? "true").toLowerCase() !== "false",
      };

async function main() {
  const connection = await mysql.createConnection({
    host: env("TIDB_HOST"),
    port: Number(process.env.TIDB_PORT ?? 4000),
    user: env("TIDB_USER"),
    password: env("TIDB_PASSWORD"),
    ssl,
    charset: "utf8mb4",
    connectTimeout: 20_000,
  });

  try {
    console.log(`→ เชื่อมต่อ TiDB Cloud (${process.env.TIDB_HOST}) สำเร็จ`);

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`,
    );
    await connection.query(`USE \`${database}\``);

    const schemaPath = fileURLToPath(new URL("../db/schema.sql", import.meta.url));
    const statements = readFileSync(schemaPath, "utf8")
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean)
      .filter((statement) => !/^(create database|use)\b/i.test(statement));

    for (const statement of statements) {
      await connection.query(statement);
    }
    console.log(`→ สร้าง/ตรวจสอบตารางในฐานข้อมูล "${database}" เรียบร้อย (${statements.length} คำสั่ง)`);

    const [countRows] = await connection.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM reports",
    );
    const total = Number(countRows[0]?.total ?? 0);

    if (!seed) {
      console.log("→ ข้ามข้อมูลตัวอย่าง (--no-seed)");
    } else if (total > 0) {
      console.log(`→ มีรายงานอยู่แล้ว ${total} รายการ ข้ามข้อมูลตัวอย่าง`);
    } else {
      const now = new Date().toISOString();
      for (const report of seedReports) {
        await connection.execute(REPORT_UPSERT_SQL, reportRowParams(report, now));
      }
      console.log(`→ ใส่ข้อมูลตัวอย่าง ${seedReports.length} รายงานแล้ว`);
    }

    const [tables] = await connection.query<RowDataPacket[]>("SHOW TABLES");
    console.log(
      `✅ พร้อมใช้งาน: ${tables.map((row) => Object.values(row)[0]).join(", ")} — ` +
        "ตั้ง NEXT_PUBLIC_DATA_BACKEND=tidb แล้วรีสตาร์ท dev server",
    );
  } finally {
    await connection.end();
  }
}

main().catch((error: unknown) => {
  const info = describeDatabaseError(error);
  console.error(`❌ สร้างฐานข้อมูลไม่สำเร็จ: ${info.error}`);
  console.error(`   👉 ${info.hint}`);
  process.exitCode = 1;
});
