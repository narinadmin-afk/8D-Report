import { NextResponse } from "next/server";
import { withTiDB } from "@/lib/server/api";
import { deleteReport, getReport, saveReport } from "@/lib/server/reports-store";
import type { Report } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  return withTiDB(async () => {
    const report = await getReport(id);
    return report
      ? NextResponse.json(report)
      : NextResponse.json({ error: "ไม่พบรายงานที่ต้องการเปิด" }, { status: 404 });
  });
}

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;

  let body: Report;
  try {
    body = (await request.json()) as Report;
  } catch {
    return NextResponse.json({ error: "ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง" }, { status: 400 });
  }

  if (!body?.header?.reportNo) {
    return NextResponse.json({ error: "ไม่พบเลขที่รายงาน (reportNo)" }, { status: 400 });
  }

  return withTiDB(async () => NextResponse.json(await saveReport({ ...body, id })));
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  return withTiDB(async () => {
    const removed = await deleteReport(id);
    return removed
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "ไม่พบรายงานที่ต้องการลบ" }, { status: 404 });
  });
}
