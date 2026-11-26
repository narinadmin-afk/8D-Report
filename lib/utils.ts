import { STEPS } from "./constants";
import type { Report, StepKey } from "./types";

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** UUID for rows and Supabase Storage paths. */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `00000000-0000-4000-8000-${Date.now().toString(16).padStart(12, "0").slice(-12)}`;
}

export function todayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDateInput(value?: string | null): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function isOverdue(report: Report): boolean {
  if (report.header.status === "closed") return false;
  if (!report.header.dueDate) return false;
  return report.header.dueDate.slice(0, 10) < todayISO();
}

export function daysUntil(dateISO?: string | null): number | null {
  if (!dateISO) return null;
  const target = new Date(`${dateISO.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date(`${todayISO()}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function nextReportNo(existing: Report[]): string {
  const year = new Date().getFullYear();
  const prefix = `8D-${year}-`;
  let max = 0;
  for (const report of existing) {
    if (report.header.reportNo.startsWith(prefix)) {
      const seq = Number(report.header.reportNo.slice(prefix.length));
      if (Number.isFinite(seq) && seq > max) max = seq;
    }
  }
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export interface StepStatus {
  key: StepKey;
  complete: boolean;
  missing: string[];
}

function filled(value: string | undefined | null): boolean {
  return Boolean(value && value.trim().length > 0);
}

/** Validation shared by the progress bar, tab badges and the submit guard. */
export function getStepStatus(report: Report, step: StepKey): StepStatus {
  const missing: string[] = [];

  switch (step) {
    case "D0":
      if (!filled(report.d0.symptom)) missing.push("อาการปัญหาเบื้องต้น");
      if (!filled(report.d0.urgency)) missing.push("ระดับความเร่งด่วน");
      if (!filled(report.d0.initialAction)) missing.push("มาตรการฉุกเฉินเบื้องต้น");
      break;
    case "D1":
      if (!report.d1.team.length) missing.push("สมาชิกทีมอย่างน้อย 2 คน");
      if (report.d1.team.length === 1) missing.push("สมาชิกทีมอย่างน้อย 2 คน");
      if (report.d1.team.some((m) => !filled(m.name))) missing.push("ชื่อสมาชิกทีมให้ครบ");
      break;
    case "D2":
      if (!filled(report.d2.what)) missing.push("What");
      if (!filled(report.d2.where)) missing.push("Where");
      if (!filled(report.d2.when)) missing.push("When");
      if (!filled(report.d2.who)) missing.push("Who");
      if (!filled(report.d2.how)) missing.push("How");
      if (!filled(report.d2.problemStatement)) missing.push("Problem Statement");
      break;
    case "D3":
      if (!report.d3.actions.length) missing.push("มาตรการกักกันอย่างน้อย 1 รายการ");
      if (report.d3.actions.some((a) => !filled(a.location) || !filled(a.method)))
        missing.push("รายละเอียดจุดกักกันและวิธีคัดแยก");
      if (
        report.d3.actions.length > 0 &&
        !report.d3.actions.every((a) => a.verified || filled(a.verification))
      )
        missing.push("ยืนยันประสิทธิภาพมาตรการ");
      break;
    case "D4":
      if (!filled(report.d4.occurrence.rootCause)) missing.push("สาเหตุต้นตอ (Occurrence)");
      if (!filled(report.d4.escape.rootCause)) missing.push("จุดหลุดรอด (Escape)");
      if (!filled(report.d4.evidence)) missing.push("หลักฐานยืนยันสาเหตุ");
      if (report.d4.occurrence.whys.filter(filled).length < 3)
        missing.push("5 Why ฝั่ง Occurrence อย่างน้อย 3 ข้อ");
      break;
    case "D5":
      if (!report.d5.actions.length) missing.push("มาตรการแก้ไขอย่างน้อย 1 รายการ");
      if (report.d5.actions.some((a) => !filled(a.action) || !filled(a.rootCauseRef)))
        missing.push("ผูกมาตรการกับสาเหตุและระบุรายละเอียด");
      if (
        report.d5.actions.length > 0 &&
        !report.d5.actions.every((a) => filled(a.testPlan))
      )
        missing.push("แผนทดสอบ/ทวนสอบ");
      break;
    case "D6":
      if (!filled(report.d6.implementationDate)) missing.push("วันที่เริ่มใช้จริง");
      if (!filled(report.d6.beforeResult)) missing.push("ผลก่อนแก้ไข");
      if (!filled(report.d6.afterResult)) missing.push("ผลหลังแก้ไข");
      if (report.d6.validationStatus === "pending") missing.push("สถานะการทวนสอบ");
      break;
    case "D7":
      if (!report.d7.documents.length) missing.push("อัปเดตเอกสารมาตรฐานอย่างน้อย 1 รายการ");
      if (report.d7.documents.some((d) => !filled(d.docNo) || !filled(d.revision)))
        missing.push("เลขเอกสารและ Revision ให้ครบ");
      break;
    case "D8":
      if (!filled(report.d8.summary)) missing.push("สรุปผลลัพธ์");
      if (!filled(report.d8.lessonsLearned)) missing.push("บทเรียนที่ได้รับ");
      if (!filled(report.d8.approval.approverName)) missing.push("ชื่อผู้อนุมัติ");
      if (report.d8.approval.decision === "pending") missing.push("ผลการอนุมัติ");
      break;
  }

  return {
    key: step,
    complete: missing.length === 0,
    missing: Array.from(new Set(missing)),
  };
}

export function getStepStatuses(report: Report): StepStatus[] {
  return STEPS.map((step) => getStepStatus(report, step.key));
}

export function getProgress(report: Report): number {
  const statuses = getStepStatuses(report);
  const done = statuses.filter((s) => s.complete).length;
  return Math.round((done / statuses.length) * 100);
}

export function getMissingForSubmit(report: Report): { key: StepKey; label: string; missing: string[] }[] {
  return getStepStatuses(report)
    .filter((s) => s.missing.length > 0)
    .map((s) => {
      const meta = STEPS.find((m) => m.key === s.key)!;
      return { key: s.key, label: `${s.key} ${meta.title}`, missing: s.missing };
    });
}

export function sortReports(reports: Report[]): Report[] {
  return [...reports].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export function downloadJson(report: Report) {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.header.reportNo}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
