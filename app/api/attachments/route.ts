import { NextResponse } from "next/server";
import { STEPS } from "@/lib/constants";
import { MAX_ATTACHMENT_BYTES } from "@/lib/repository/types";
import { withTiDB } from "@/lib/server/api";
import { reportExists, saveAttachment } from "@/lib/server/reports-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_STEPS = new Set<string>(["HEADER", ...STEPS.map((step) => step.key)]);

/** POST /api/attachments — multipart (file, step, reportId) เก็บไบต์ลง TiDB */
export async function POST(request: Request) {
  return withTiDB(async () => {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json({ error: "ไม่สามารถอ่านไฟล์ที่อัปโหลดได้" }, { status: 400 });
    }

    const file = form.get("file");
    const reportId = String(form.get("reportId") ?? "");
    const step = String(form.get("step") ?? "HEADER");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "ไม่พบไฟล์แนบ" }, { status: 400 });
    }
    if (!reportId) {
      return NextResponse.json({ error: "ไม่พบรหัสรายงานสำหรับไฟล์แนบ" }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json(
        { error: "ไฟล์ว่าง (0 ไบต์) — เลือกไฟล์ที่มีข้อมูลแล้วลองใหม่" },
        { status: 400 },
      );
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: "ไฟล์มีขนาดเกิน 4 MB กรุณาเลือกไฟล์ที่เล็กลง" },
        { status: 413 },
      );
    }
    if (!VALID_STEPS.has(step)) {
      return NextResponse.json(
        { error: `ขั้น "${step}" ไม่ถูกต้อง — ใช้ D0–D8 หรือ HEADER` },
        { status: 400 },
      );
    }
    if (!(await reportExists(reportId))) {
      return NextResponse.json(
        { error: "ไม่พบรายงานสำหรับไฟล์แนบ — reportId ไม่มีอยู่ในฐานข้อมูล" },
        { status: 400 },
      );
    }

    const attachment = await saveAttachment({
      reportId,
      step,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      content: Buffer.from(await file.arrayBuffer()),
    });
    return NextResponse.json(attachment, { status: 201 });
  });
}
