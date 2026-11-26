import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Attachment, Report, StepKey } from "../types";
import { newId } from "../utils";
import { MAX_ATTACHMENT_BYTES, type ReportsRepository } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET ?? "8d-attachments";

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}

interface ReportRow {
  id: string;
  report_no: string;
  status: string;
  customer: string | null;
  department: string | null;
  due_date: string | null;
  data: Report;
  created_at: string;
  updated_at: string;
}

function rowToReport(row: ReportRow): Report {
  return {
    ...row.data,
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function reportToRow(report: Report) {
  return {
    id: report.id,
    report_no: report.header.reportNo,
    status: report.header.status,
    customer: report.header.customer || null,
    department: report.header.department || null,
    due_date: report.header.dueDate || null,
    data: report,
    updated_at: new Date().toISOString(),
  };
}

export const supabaseRepository: ReportsRepository = {
  mode: "supabase",

  async list() {
    const { data, error } = await getSupabaseClient()
      .from("reports")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as ReportRow[]).map(rowToReport);
  },

  async get(id) {
    const { data, error } = await getSupabaseClient()
      .from("reports")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? rowToReport(data as ReportRow) : null;
  },

  async save(report) {
    const next: Report = {
      ...report,
      id: report.id || newId(),
      updatedAt: new Date().toISOString(),
    };
    const { data, error } = await getSupabaseClient()
      .from("reports")
      .upsert(reportToRow(next), { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return rowToReport(data as ReportRow);
  },

  async remove(id) {
    const { error } = await getSupabaseClient().from("reports").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async uploadAttachment(file, step, reportId) {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      throw new Error("ไฟล์มีขนาดเกิน 4 MB กรุณาเลือกไฟล์ที่เล็กลง");
    }
    const safeName = file.name.replace(/[^\w.\-ก-๙]+/g, "_");
    const path = `${reportId}/${step}/${newId()}-${safeName}`;
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) throw new Error(error.message);

    const { data: signed } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60 * 24 * 7);

    return {
      id: newId(),
      step: step as StepKey,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      url: signed?.signedUrl ?? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl,
      uploadedAt: new Date().toISOString(),
    };
  },
};
