import { NextResponse } from "next/server";
import { withTiDB } from "@/lib/server/api";
import { deleteAttachment, getAttachment } from "@/lib/server/reports-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withTiDB(async () => {
    // idempotent: ลบซ้ำ/ลบไฟล์ที่ถูกลบไปแล้วก็ถือว่าสำเร็จ
    await deleteAttachment(id);
    return new NextResponse(null, { status: 204 });
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withTiDB(async () => {
    const attachment = await getAttachment(id);
    if (!attachment) {
      return NextResponse.json({ error: "ไม่พบไฟล์แนบ" }, { status: 404 });
    }

    const download = new URL(request.url).searchParams.has("download");
    return new Response(new Uint8Array(attachment.content), {
      headers: {
        "Content-Type": attachment.mime_type,
        "Content-Length": String(attachment.size_bytes),
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(
          attachment.file_name,
        )}`,
      },
    });
  });
}
