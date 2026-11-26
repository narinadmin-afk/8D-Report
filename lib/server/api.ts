import { NextResponse } from "next/server";
import { isTiDBConfigured } from "./db";
import { describeDatabaseError } from "./errors";

/**
 * ครอบ route handler ด้วย 2 อย่างที่ทุก route ต้องมี:
 *   1) ตรวจว่าตั้งค่า TiDB ครบหรือยัง (คืน 503 พร้อมวิธีแก้)
 *   2) แปลง error ของ MySQL/TiDB เป็น { error, hint } ที่อ่านแล้วรู้ว่าต้องทำอะไร
 */
export async function withTiDB(handler: () => Promise<Response>): Promise<Response> {
  if (!isTiDBConfigured()) {
    return NextResponse.json(
      {
        error: "เซิร์ฟเวอร์ยังไม่ได้ตั้งค่าการเชื่อมต่อ TiDB",
        hint: "ใส่ TIDB_HOST, TIDB_USER, TIDB_PASSWORD (และ TIDB_DATABASE) ใน .env.local แล้วรีสตาร์ท `bun run dev`",
      },
      { status: 503 },
    );
  }

  try {
    return await handler();
  } catch (error) {
    const info = describeDatabaseError(error);
    return NextResponse.json(
      { error: info.error, hint: info.hint, code: info.code },
      { status: info.status },
    );
  }
}
