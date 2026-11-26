import type { Attachment, Report, StepKey } from "../types";

export type StorageMode = "local" | "supabase" | "tidb";

export interface ReportsRepository {
  mode: StorageMode;
  list(): Promise<Report[]>;
  get(id: string): Promise<Report | null>;
  save(report: Report): Promise<Report>;
  remove(id: string): Promise<void>;
  uploadAttachment(file: File, step: StepKey | "HEADER", reportId: string): Promise<Attachment>;
  /** ลบไฟล์แนบออกจากที่เก็บถาวร (โหมดที่เก็บไฟล์แยกจากรายงานเท่านั้น) */
  removeAttachment?(attachment: Attachment): Promise<void>;
}

export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
export const ACCEPTED_ATTACHMENT_TYPES =
  "image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt";
