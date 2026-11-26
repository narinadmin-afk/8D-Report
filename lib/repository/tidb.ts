import type { Attachment, Report } from "../types";
import { newId } from "../utils";
import { MAX_ATTACHMENT_BYTES, type ReportsRepository } from "./types";

/**
 * TiDB mode: the browser talks to Next.js API routes, which hold the MySQL
 * connection to TiDB Cloud. Credentials never reach the client bundle.
 */

const REPORTS_URL = "/api/reports";
const ATTACHMENTS_URL = "/api/attachments";

interface ApiErrorPayload {
  error?: string;
  hint?: string;
}

async function send(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, cache: "no-store" });
  } catch {
    throw new Error(
      "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ — ตรวจว่า dev server ยังรันอยู่ (`bun run dev`) แล้วลองอีกครั้ง",
    );
  }
}

/** อ่าน response และรวม error + hint จาก API เป็นข้อความเดียวที่บอกวิธีแก้ */
async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as ApiErrorPayload | null;
    const message = payload?.error
      ? payload.hint
        ? `${payload.error} — ${payload.hint}`
        : payload.error
      : `เรียกข้อมูลไม่สำเร็จ (${response.status})`;
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function jsonBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const tidbRepository: ReportsRepository = {
  mode: "tidb",

  async list() {
    return readJson<Report[]>(await send(REPORTS_URL));
  },

  async get(id) {
    const response = await send(`${REPORTS_URL}/${encodeURIComponent(id)}`);
    if (response.status === 404) return null;
    return readJson<Report>(response);
  },

  async save(report) {
    const id = report.id || newId();
    return readJson<Report>(
      await send(`${REPORTS_URL}/${encodeURIComponent(id)}`, jsonBody("PUT", { ...report, id })),
    );
  },

  async remove(id) {
    await readJson<void>(await send(`${REPORTS_URL}/${encodeURIComponent(id)}`, { method: "DELETE" }));
  },

  async uploadAttachment(file, step, reportId) {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      throw new Error("ไฟล์มีขนาดเกิน 4 MB กรุณาเลือกไฟล์ที่เล็กลง");
    }
    const form = new FormData();
    form.append("file", file);
    form.append("step", step);
    form.append("reportId", reportId);
    return readJson<Attachment>(await send(ATTACHMENTS_URL, { method: "POST", body: form }));
  },

  async removeAttachment(attachment) {
    // ไฟล์ที่ฝังมาในตัวรายงาน (data URL) ไม่มีแถวในฐานข้อมูลให้ลบ
    if (attachment.url.startsWith("data:")) return;
    await readJson<void>(
      await send(`${ATTACHMENTS_URL}/${encodeURIComponent(attachment.id)}`, { method: "DELETE" }),
    );
  },
};
