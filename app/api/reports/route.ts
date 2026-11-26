import { NextResponse } from "next/server";
import { withTiDB } from "@/lib/server/api";
import { listReports } from "@/lib/server/reports-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/reports — รายงานทั้งหมด เรียงใหม่สุดก่อน (การบันทึกใช้ PUT /api/reports/[id]) */
export async function GET() {
  return withTiDB(async () => NextResponse.json(await listReports()));
}
