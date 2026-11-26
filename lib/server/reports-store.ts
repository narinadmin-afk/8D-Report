import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Attachment, Report } from "../types";
import { newId } from "../utils";
import { getPool } from "./db";

interface ReportRow extends RowDataPacket {
  id: string;
  data: unknown;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  closed_at: string | null;
}

interface AttachmentRow extends RowDataPacket {
  id: string;
  report_id: string;
  step: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  content: Buffer;
  uploaded_at: string;
}

export const REPORT_UPSERT_SQL = `
INSERT INTO reports (
  id, report_no, title, status, severity, customer, department, owner,
  part_no, lot_no, due_date, defect_qty, data, submitted_at, closed_at, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON DUPLICATE KEY UPDATE
  report_no = VALUES(report_no),
  title = VALUES(title),
  status = VALUES(status),
  severity = VALUES(severity),
  customer = VALUES(customer),
  department = VALUES(department),
  owner = VALUES(owner),
  part_no = VALUES(part_no),
  lot_no = VALUES(lot_no),
  due_date = VALUES(due_date),
  defect_qty = VALUES(defect_qty),
  data = VALUES(data),
  submitted_at = VALUES(submitted_at),
  closed_at = VALUES(closed_at),
  updated_at = VALUES(updated_at)
`;

export type ReportRowValues = (string | number | null)[];

function nullable(value: string | undefined | null): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** MySQL DATETIME(3) in UTC: "2026-11-26 08:30:00.000". */
export function toMysqlDateTime(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 23).replace("T", " ");
}

export function fromMysqlDateTime(value?: string | null): string | undefined {
  if (!value) return undefined;
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalized.endsWith("Z") ? normalized : `${normalized}Z`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Columns for the upsert statement. `nowISO` is the timestamp the save was made at. */
export function reportRowParams(report: Report, nowISO: string): ReportRowValues {
  return [
    report.id,
    report.header.reportNo || "8D-UNTITLED",
    report.header.title ?? "",
    report.header.status,
    report.header.severity,
    nullable(report.header.customer),
    nullable(report.header.department),
    nullable(report.header.owner),
    nullable(report.header.partNo),
    nullable(report.header.lotNo),
    report.header.dueDate ? report.header.dueDate.slice(0, 10) : null,
    Number.isFinite(Number(report.header.defectQty)) ? Number(report.header.defectQty) : 0,
    JSON.stringify({ ...report, updatedAt: nowISO }),
    toMysqlDateTime(report.submittedAt),
    toMysqlDateTime(report.closedAt),
    toMysqlDateTime(report.createdAt) ?? toMysqlDateTime(nowISO),
    toMysqlDateTime(nowISO),
  ];
}

function parseReportData(value: unknown): Report {
  if (typeof value === "string") return JSON.parse(value) as Report;
  if (Buffer.isBuffer(value)) return JSON.parse(value.toString("utf8")) as Report;
  if (value && typeof value === "object") return value as Report;
  throw new Error("ข้อมูลรายงานในฐานข้อมูลไม่ถูกต้อง");
}

function rowToReport(row: ReportRow): Report {
  const data = parseReportData(row.data);
  return {
    ...data,
    id: row.id,
    createdAt: fromMysqlDateTime(row.created_at) ?? data.createdAt,
    updatedAt: fromMysqlDateTime(row.updated_at) ?? data.updatedAt,
    submittedAt: fromMysqlDateTime(row.submitted_at) ?? data.submittedAt,
    closedAt: fromMysqlDateTime(row.closed_at) ?? data.closedAt,
  };
}

export async function listReports(): Promise<Report[]> {
  const [rows] = await getPool().query<ReportRow[]>(
    "SELECT * FROM reports ORDER BY updated_at DESC",
  );
  return rows.map(rowToReport);
}

export async function getReport(id: string): Promise<Report | null> {
  const [rows] = await getPool().query<ReportRow[]>("SELECT * FROM reports WHERE id = ? LIMIT 1", [
    id,
  ]);
  return rows.length > 0 ? rowToReport(rows[0]) : null;
}

export async function saveReport(input: Report): Promise<Report> {
  const nowISO = new Date().toISOString();
  const report: Report = {
    ...input,
    id: input.id || newId(),
    createdAt: input.createdAt || nowISO,
    updatedAt: nowISO,
  };
  await getPool().execute(REPORT_UPSERT_SQL, reportRowParams(report, nowISO));
  return report;
}

export async function deleteReport(id: string): Promise<boolean> {
  const pool = getPool();
  await pool.execute("DELETE FROM report_attachments WHERE report_id = ?", [id]);
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM reports WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

export async function reportExists(id: string): Promise<boolean> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT 1 AS found FROM reports WHERE id = ? LIMIT 1",
    [id],
  );
  return rows.length > 0;
}

export async function saveAttachment(input: {
  reportId: string;
  step: string;
  fileName: string;
  mimeType: string;
  content: Buffer;
}): Promise<Attachment> {
  const id = newId();
  const uploadedAt = new Date().toISOString();
  await getPool().execute(
    `INSERT INTO report_attachments
       (id, report_id, step, file_name, mime_type, size_bytes, content, uploaded_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.reportId,
      input.step,
      input.fileName,
      input.mimeType,
      input.content.length,
      input.content,
      toMysqlDateTime(uploadedAt),
    ],
  );

  return {
    id,
    step: input.step as Attachment["step"],
    name: input.fileName,
    size: input.content.length,
    type: input.mimeType,
    url: `/api/attachments/${id}`,
    uploadedAt,
  };
}

export async function deleteAttachment(id: string): Promise<boolean> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM report_attachments WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}

export async function getAttachment(id: string): Promise<AttachmentRow | null> {
  const [rows] = await getPool().query<AttachmentRow[]>(
    "SELECT * FROM report_attachments WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}
