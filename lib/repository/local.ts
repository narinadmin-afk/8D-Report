import { seedReports } from "../mock-data";
import { newId } from "../utils";
import type { Attachment, Report, StepKey } from "../types";
import { MAX_ATTACHMENT_BYTES, type ReportsRepository } from "./types";

const STORAGE_KEY = "8d-reports-v1";
// localStorage quota is ~5 MB per origin and data URLs add ~33% overhead.
const LOCAL_MAX_ATTACHMENT_BYTES = 1.5 * 1024 * 1024;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readAll(): Report[] {
  if (!isBrowser()) return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = seedReports.map((report) => ({ ...report }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as Report[];
    if (!Array.isArray(parsed)) return [];
    // Repair reports seeded before ids were generated (older demo data).
    let repaired = false;
    const reports = parsed.map((report) => {
      if (report.id) return report;
      repaired = true;
      return { ...report, id: newId() };
    });
    if (repaired) writeAll(reports);
    return reports;
  } catch {
    return [];
  }
}

function writeAll(reports: Report[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์ได้"));
    reader.readAsDataURL(file);
  });
}

export const localRepository: ReportsRepository = {
  mode: "local",

  async list() {
    return readAll().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  },

  async get(id) {
    return readAll().find((report) => report.id === id) ?? null;
  },

  async save(report) {
    const all = readAll();
    const next: Report = {
      ...report,
      id: report.id || newId(),
      updatedAt: new Date().toISOString(),
    };
    const index = all.findIndex((item) => item.id === next.id);
    if (index >= 0) {
      all[index] = next;
    } else {
      all.unshift(next);
    }
    writeAll(all);
    return next;
  },

  async remove(id) {
    writeAll(readAll().filter((report) => report.id !== id));
  },

  async uploadAttachment(file, step) {
    if (file.size > LOCAL_MAX_ATTACHMENT_BYTES) {
      throw new Error(
        "โหมดสาธิตจำกัดไฟล์ไม่เกิน 1.5 MB (เชื่อม Supabase เพื่ออัปโหลดได้ถึง 4 MB)",
      );
    }
    const url = await readFileAsDataUrl(file);
    return {
      id: newId(),
      step: step as StepKey,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      url,
      uploadedAt: new Date().toISOString(),
    };
  },
};

/** For demo reset from the dashboard. */
export function resetLocalReports(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedReports.map((r) => ({ ...r }))));
}
