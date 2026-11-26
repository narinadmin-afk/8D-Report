"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { STATUS_LABELS, STATUS_STYLES, STEPS } from "@/lib/constants";
import { createNewReport } from "@/lib/mock-data";
import { reportsRepository } from "@/lib/repository";
import type { Report, StepKey } from "@/lib/types";
import {
  formatDateTime,
  getMissingForSubmit,
  getProgress,
  getStepStatuses,
  nextReportNo,
  todayISO,
} from "@/lib/utils";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PrinterIcon,
  SaveIcon,
  SendIcon,
} from "../ui/icons";
import { ReportHeaderForm } from "./ReportHeaderForm";
import { StepPanel } from "./StepPanel";
import { StepTabs } from "./StepTabs";
import { SubmitChecklist, type MissingGroup } from "./SubmitChecklist";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

const saveLabels: Record<SaveState, string> = {
  idle: "พร้อมแก้ไข",
  dirty: "มีการแก้ไขที่ยังไม่บันทึก",
  saving: "กำลังบันทึก...",
  saved: "บันทึกแล้ว",
  error: "บันทึกไม่สำเร็จ",
};

export function ReportEditor({ reportId }: { reportId?: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<StepKey>("D0");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [checklist, setChecklist] = useState<MissingGroup[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const editVersion = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        if (reportId) {
          const existing = await reportsRepository.get(reportId);
          if (!existing) throw new Error("ไม่พบรายงานที่ต้องการเปิด");
          if (active) setReport(existing);
        } else {
          const all = await reportsRepository.list();
          if (active) setReport(createNewReport(nextReportNo(all)));
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "โหลดรายงานไม่สำเร็จ");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [reportId]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const handleUpdate = useCallback((updater: (draft: Report) => Report) => {
    editVersion.current += 1;
    setSaveState("dirty");
    setReport((prev) => (prev ? updater(prev) : prev));
  }, []);

  const persist = useCallback(
    async (target: Report, options?: { silent?: boolean }): Promise<Report | null> => {
      setSaveState("saving");
      try {
        const saved = await reportsRepository.save(target);
        setReport((prev) =>
          prev ? { ...prev, id: saved.id, updatedAt: saved.updatedAt } : saved,
        );
        setSaveState("saved");
        if (!options?.silent) showToast("บันทึกข้อมูลเรียบร้อยแล้ว");
        if (typeof window !== "undefined" && window.location.pathname === "/reports/new") {
          window.history.replaceState(null, "", `/reports/${saved.id}`);
        }
        return saved;
      } catch (err) {
        setSaveState("error");
        setError(err instanceof Error ? err.message : "บันทึกข้อมูลไม่สำเร็จ");
        return null;
      }
    },
    [showToast],
  );

  // Debounced autosave so switching tabs / closing the browser does not lose work.
  useEffect(() => {
    if (!report || saveState !== "dirty") return;
    const version = editVersion.current;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const saved = await reportsRepository.save(report);
          setReport((prev) =>
            prev ? { ...prev, id: saved.id, updatedAt: saved.updatedAt } : prev,
          );
          if (editVersion.current === version) setSaveState("saved");
        } catch (err) {
          setSaveState("error");
          setError(err instanceof Error ? err.message : "บันทึกอัตโนมัติไม่สำเร็จ");
        }
      })();
    }, 900);
    return () => clearTimeout(timer);
  }, [report, saveState]);

  useEffect(() => {
    if (saveState !== "dirty" && saveState !== "saving") return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  const handleUpload = useCallback(
    async (file: File, step: StepKey) => {
      if (!report) throw new Error("ยังไม่พร้อมสำหรับอัปโหลด");
      return reportsRepository.uploadAttachment(file, step, report.id);
    },
    [report],
  );

  const handleSaveDraft = async () => {
    if (!report) return;
    const progress = getProgress(report);
    const next: Report =
      report.header.status === "draft" && progress > 0
        ? { ...report, header: { ...report.header, status: "in_progress" } }
        : report;
    setReport(next);
    setSaveState("saved");
    await persist(next);
  };

  const handleSubmit = async () => {
    if (!report) return;
    const missing = getMissingForSubmit(report);
    if (missing.length > 0) {
      setChecklist(missing);
      return;
    }
    const next: Report = {
      ...report,
      header: { ...report.header, status: "pending_approval" },
      submittedAt: new Date().toISOString(),
    };
    setReport(next);
    const saved = await persist(next);
    if (saved) showToast("ส่งรายงานเพื่ออนุมัติเรียบร้อยแล้ว");
  };

  const handleRequestClose = async () => {
    if (!report) return;
    const missing = getMissingForSubmit(report);
    if (missing.length > 0) {
      setChecklist(missing);
      return;
    }
    if (report.d8.approval.decision !== "approved") {
      showToast("ต้องเลือกผลการอนุมัติเป็น 'อนุมัติ / ปิดรายงาน' ก่อน");
      setActiveStep("D8");
      return;
    }
    const now = todayISO();
    const next: Report = {
      ...report,
      header: { ...report.header, status: "closed" },
      closedAt: new Date().toISOString(),
      d8: {
        ...report.d8,
        approval: {
          ...report.d8.approval,
          closureDate: report.d8.approval.closureDate || now,
          approvedAt: report.d8.approval.approvedAt ?? new Date().toISOString(),
        },
      },
    };
    setReport(next);
    const saved = await persist(next);
    if (saved) showToast("ปิดรายงาน 8D เรียบร้อยแล้ว");
  };

  const handlePrint = async () => {
    if (!report) return;
    const saved = await persist(report, { silent: true });
    if (!saved) return;
    window.open(`/reports/${saved.id}/print`, "_blank", "noopener");
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="h-40 animate-pulse rounded-xl bg-white shadow-card" />
        <div className="h-96 animate-pulse rounded-xl bg-white shadow-card" />
      </div>
    );
  }

  if (!report) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold text-slate-900">
          {error ?? "ไม่พบรายงานที่ต้องการเปิด"}
        </p>
        {error ? null : (
          <p className="mt-1 text-xs text-slate-500">รายงานอาจถูกลบ หรือลิงก์ไม่ถูกต้อง</p>
        )}
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" /> กลับ Dashboard
        </Link>
      </Card>
    );
  }

  const stepIndex = STEPS.findIndex((step) => step.key === activeStep);
  const statuses = getStepStatuses(report);
  const progress = getProgress(report);
  const completedSteps = statuses.filter((status) => status.complete).length;
  const isClosed = report.header.status === "closed";

  return (
    <div className="space-y-4 pb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-brand-600"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" /> กลับ Dashboard
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-lg font-bold text-slate-900">
              {report.header.reportNo}
            </h1>
            <Badge className={STATUS_STYLES[report.header.status]}>
              {STATUS_LABELS[report.header.status]}
            </Badge>
            <span className="text-xs text-slate-500">
              {report.header.title || "ยังไม่ได้ระบุหัวข้อปัญหา"}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            สร้างเมื่อ {formatDateTime(report.createdAt)} · แก้ไขล่าสุด{" "}
            {formatDateTime(report.updatedAt)}
            {report.submittedAt ? ` · ส่งอนุมัติ ${formatDateTime(report.submittedAt)}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`mr-1 inline-flex items-center gap-1.5 text-[11px] font-medium ${
              saveState === "error"
                ? "text-rose-600"
                : saveState === "saved"
                  ? "text-emerald-600"
                  : "text-slate-500"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                saveState === "error"
                  ? "bg-rose-500"
                  : saveState === "saved"
                    ? "bg-emerald-500"
                    : "bg-amber-400"
              }`}
            />
            {saveLabels[saveState]}
          </span>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <PrinterIcon className="h-4 w-4" /> พิมพ์ / PDF
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <SaveIcon className="h-4 w-4" /> บันทึกฉบับร่าง
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isClosed}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SendIcon className="h-4 w-4" />
            {report.header.status === "pending_approval" ? "ส่งอนุมัติอีกครั้ง" : "ส่งอนุมัติ"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="font-semibold underline"
          >
            ปิด
          </button>
        </div>
      ) : null}

      {isClosed ? (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            รายงานนี้ปิดแล้วเมื่อ {formatDateTime(report.closedAt)} โดย{" "}
            {report.d8.approval.approverName || "—"} — การแก้ไขจะถูกบันทึกเป็นประวัติย้อนหลัง
          </span>
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">ข้อมูลรายงาน</h2>
            <p className="text-[11px] text-slate-500">
              ข้อมูลส่วนหัวใช้ร่วมกันทุกขั้นตอน D0–D8
            </p>
          </div>
          <div className="min-w-[180px]">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>ความคืบหน้ารวม</span>
              <span className="text-slate-800">{progress}%</span>
            </div>
            <ProgressBar value={progress} tone={progress === 100 ? "emerald" : "brand"} />
            <p className="mt-1 text-right text-[10px] text-slate-400">
              ครบ {completedSteps}/{STEPS.length} ขั้นตอน
            </p>
          </div>
        </div>
        <ReportHeaderForm report={report} update={handleUpdate} />
      </Card>

      <Card className="overflow-hidden">
        <StepTabs report={report} active={activeStep} onChange={setActiveStep} />
        <div className="p-5">
          <StepPanel
            step={activeStep}
            report={report}
            update={handleUpdate}
            upload={handleUpload}
            onRequestClose={handleRequestClose}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setActiveStep(STEPS[Math.max(0, stepIndex - 1)].key)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            {stepIndex > 0 ? STEPS[stepIndex - 1].key : "ก่อนหน้า"}
          </button>
          <span className="text-[11px] text-slate-500">
            ขั้นตอนที่ {stepIndex + 1} จาก {STEPS.length}
          </span>
          <button
            type="button"
            disabled={stepIndex === STEPS.length - 1}
            onClick={() =>
              setActiveStep(STEPS[Math.min(STEPS.length - 1, stepIndex + 1)].key)
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {stepIndex < STEPS.length - 1 ? STEPS[stepIndex + 1].key : "จบ"}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </Card>

      {checklist ? (
        <SubmitChecklist
          groups={checklist}
          onClose={() => setChecklist(null)}
          onGoTo={(step) => {
            setActiveStep(step);
            setChecklist(null);
          }}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
