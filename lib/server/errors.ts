/**
 * แปลง error จาก MySQL/TiDB เป็นข้อความภาษาไทยที่บอกสาเหตุและวิธีแก้
 * ใช้ร่วมกันทั้ง API routes และสคริปต์ db:init
 */

export interface DatabaseErrorInfo {
  status: number;
  error: string;
  hint: string;
  code?: string;
}

export function databaseName(): string {
  return process.env.TIDB_DATABASE ?? "8d_report";
}

function errorCode(error: unknown): string {
  if (!error || typeof error !== "object") return "";
  const value = (error as { code?: unknown }).code;
  return typeof value === "string" ? value : "";
}

const DEFAULT_HINT =
  "ตรวจค่า TIDB_* ใน .env.local และสถานะคลัสเตอร์ใน TiDB Cloud Console แล้วรีสตาร์ท `bun run dev`";

export function describeDatabaseError(error: unknown): DatabaseErrorInfo {
  const code = errorCode(error);
  const raw = error instanceof Error ? error.message : String(error);

  switch (code) {
    case "ER_NO_SUCH_TABLE":
      return {
        status: 500,
        code,
        error: `ฐานข้อมูล "${databaseName()}" ยังไม่มีตารางของแอป`,
        hint: "รัน `bun run db:init` เพื่อสร้างตาราง (และข้อมูลตัวอย่าง) หรือรัน db/schema.sql ใน TiDB Cloud > SQL Editor",
      };

    case "ER_BAD_FIELD_ERROR":
      return {
        status: 500,
        code,
        error: "โครงสร้างตารางไม่ตรงกับเวอร์ชันแอป",
        hint: "รัน `bun run db:init` อีกครั้ง หรือเทียบตารางกับ db/schema.sql แล้วเพิ่มคอลัมน์ที่ขาด",
      };

    case "ER_BAD_DB_ERROR":
      return {
        status: 500,
        code,
        error: `ไม่พบฐานข้อมูล "${databaseName()}"`,
        hint: "สร้างฐานข้อมูลด้วย `bun run db:init` (หรือ CREATE DATABASE ใน SQL Editor) แล้วตรวจ TIDB_DATABASE",
      };

    case "ER_ACCESS_DENIED_ERROR":
      return {
        status: 500,
        code,
        error: "TiDB ปฏิเสธการเข้าสู่ระบบ (user หรือ password ไม่ถูกต้อง)",
        hint: "คัดลอก TIDB_USER/TIDB_PASSWORD จาก TiDB Cloud > Connect มาใส่ .env.local ใหม่ แล้วรีสตาร์ท dev server (Serverless user ลงท้ายด้วย .root)",
      };

    case "ER_DBACCESS_DENIED_ERROR":
    case "ER_TABLEACCESS_DENIED_ERROR":
      return {
        status: 500,
        code,
        error: "ผู้ใช้ TiDB ไม่มีสิทธิ์เข้าถึงฐานข้อมูล/ตารางนี้",
        hint: "ใช้ user ของคลัสเตอร์ (ลงท้ายด้วย .root) หรือให้สิทธิ์ด้วย GRANT ก่อน แล้วลองใหม่",
      };

    case "ENOTFOUND":
    case "EAI_AGAIN":
      return {
        status: 503,
        code,
        error: `ต่อ TiDB Cloud ไม่ได้: ไม่พบ host "${process.env.TIDB_HOST ?? "(ยังไม่ได้ตั้งค่า)"}"`,
        hint: "ตรวจ TIDB_HOST จากหน้า Connect (Serverless ใช้ gateway01.<region>.prod.aws.tidbcloud.com) และตรวจการเชื่อมต่ออินเทอร์เน็ต",
      };

    case "ECONNREFUSED":
      return {
        status: 503,
        code,
        error: "ต่อ TiDB Cloud ไม่ได้: การเชื่อมต่อถูกปฏิเสธ",
        hint: "ตรวจ TIDB_PORT (Serverless = 4000) และสถานะคลัสเตอร์ว่า Running อยู่",
      };

    case "ETIMEDOUT":
    case "EHOSTUNREACH":
    case "ECONNRESET":
    case "PROTOCOL_SEQUENCE_TIMEOUT":
    case "PROTOCOL_CONNECTION_LOST":
      return {
        status: 503,
        code,
        error: "ต่อ TiDB Cloud ไม่ได้: หมดเวลาหรือการเชื่อมต่อหลุด",
        hint: "เพิ่ม IP ของเครื่องนี้ใน Allowlist (TiDB Cloud > Connect > Add current IP) หรือตรวจ firewall ขององค์กร แล้วลองใหม่",
      };

    case "SELF_SIGNED_CERT_IN_CHAIN":
    case "UNABLE_TO_VERIFY_LEAF_SIGNATURE":
    case "DEPTH_ZERO_SELF_SIGNED_CERT":
    case "CERT_HAS_EXPIRED":
      return {
        status: 503,
        code,
        error: "ตรวจสอบ certificate ของ TiDB Cloud ไม่ผ่าน",
        hint: "ถ้าอยู่ในเครือข่ายที่แทนที่ CA ให้ตั้ง TIDB_SSL_VERIFY=false ใน .env.local (เฉพาะกรณีนี้เท่านั้น)",
      };

    case "ER_DUP_ENTRY":
      return {
        status: 409,
        code,
        error: "เลขที่รายงานซ้ำกับรายงานที่มีอยู่ในฐานข้อมูล",
        hint: "เปลี่ยนเลขที่รายงานในส่วนหัวรายงานแล้วบันทึกอีกครั้ง",
      };

    case "ER_DATA_TOO_LONG":
      return {
        status: 400,
        code,
        error: "ข้อความยาวเกินขนาดคอลัมน์ในฐานข้อมูล",
        hint: "ย่อหัวข้อรายงาน/ชื่อลูกค้า/แผนก/ผู้รับผิดชอบให้สั้นลง แล้วบันทึกใหม่",
      };

    default:
      return {
        status: 500,
        error: raw || "เกิดข้อผิดพลาดจากฐานข้อมูล",
        hint: DEFAULT_HINT,
      };
  }
}
