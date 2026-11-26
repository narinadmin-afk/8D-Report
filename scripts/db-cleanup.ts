import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "../lib/server/db";
import { describeDatabaseError } from "../lib/server/errors";

/**
 * ลบไฟล์แนบกำพร้าใน TiDB — แถวใน report_attachments ที่ไม่พบรายงานเจ้าของใน reports
 *
 *   bun run db:cleanup            # ลบจริง
 *   bun run db:cleanup --dry-run  # แสดงว่าจะลบอะไร แต่ไม่แตะข้อมูล
 *
 * แถวกำพร้าเกิดได้เมื่อรายงานถูกลบแต่ไฟล์แนบยังค้าง (เช่นลบผ่าน SQL โดยตรง
 * หรือข้อมูลจากโค้ดรุ่นก่อนที่ยังไม่มี DELETE /api/attachments/[id])
 */

const ORPHANS_SQL = `
  SELECT a.id, a.report_id, a.step, a.file_name, a.size_bytes, a.uploaded_at
  FROM report_attachments a
  LEFT JOIN reports r ON r.id = a.report_id
  WHERE r.id IS NULL
  ORDER BY a.uploaded_at
`;

const DELETE_ORPHANS_SQL = `
  DELETE a
  FROM report_attachments a
  LEFT JOIN reports r ON r.id = a.report_id
  WHERE r.id IS NULL
`;

interface OrphanRow extends RowDataPacket {
  id: string;
  report_id: string;
  step: string;
  file_name: string;
  size_bytes: number;
  uploaded_at: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const pool = getPool();

  try {
    const [rows] = await pool.query<OrphanRow[]>(ORPHANS_SQL);
    const totalBytes = rows.reduce((sum, row) => sum + Number(row.size_bytes ?? 0), 0);

    if (rows.length === 0) {
      console.log("✅ ไม่มีไฟล์แนบกำพร้า — ไม่ต้องลบอะไร");
      return;
    }

    console.log(
      `→ พบไฟล์แนบกำพร้า ${rows.length} รายการ (รวม ${formatBytes(totalBytes)}) ` +
        `ในฐานข้อมูล "${process.env.TIDB_DATABASE ?? "8d_report"}"`,
    );
    for (const row of rows.slice(0, 10)) {
      console.log(
        `   - ${row.id}  step=${row.step}  ${row.size_bytes} ไบต์  ` +
          `report_id=${row.report_id}  ไฟล์=${row.file_name}`,
      );
    }
    if (rows.length > 10) console.log(`   … และอีก ${rows.length - 10} รายการ`);

    if (dryRun) {
      console.log("\n--dry-run: ยังไม่ลบข้อมูล — รัน `bun run db:cleanup` เพื่อลบจริง");
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(DELETE_ORPHANS_SQL);
    console.log(`\n✅ ลบไฟล์แนบกำพร้าแล้ว ${result.affectedRows} แถว`);

    const [left] = await pool.query<OrphanRow[]>(ORPHANS_SQL);
    if (left.length > 0) {
      console.warn(`⚠️ ยังเหลือ ${left.length} แถว — อาจมีข้อมูลใหม่เข้ามาระหว่างลบ ลองรันซ้ำอีกครั้ง`);
      process.exitCode = 1;
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const info = describeDatabaseError(error);
  console.error(`❌ ลบไฟล์แนบกำพร้าไม่สำเร็จ: ${info.error}`);
  console.error(`   👉 ${info.hint}`);
  process.exitCode = 1;
});
