import { STEPS, STEP_SHORT_HELP } from "@/lib/constants";
import type { Attachment, Report, StepKey } from "@/lib/types";
import { getStepStatus } from "@/lib/utils";
import { AlertIcon, CheckIcon } from "../ui/icons";
import { AttachmentsPanel } from "./AttachmentsPanel";

export function StepLayout({
  step,
  report,
  update,
  upload,
  children,
}: {
  step: StepKey;
  report: Report;
  update: (updater: (draft: Report) => Report) => void;
  upload: (file: File, step: StepKey) => Promise<Attachment>;
  children: React.ReactNode;
}) {
  const meta = STEPS.find((item) => item.key === step)!;
  const status = getStepStatus(report, step);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            {step}
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
            <p className="text-xs text-slate-500">{meta.description}</p>
          </div>
        </div>
        {status.complete ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <CheckIcon className="h-3 w-3" /> ขั้นตอนนี้ครบถ้วน
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
            <AlertIcon className="h-3 w-3" /> ยังขาด {status.missing.length} รายการ
          </span>
        )}
      </div>

      <div className="rounded-lg border border-brand-100 bg-brand-50/60 px-3.5 py-2.5 text-xs text-brand-900">
        <span className="font-semibold">คำแนะนำ: </span>
        {STEP_SHORT_HELP[step]}
      </div>

      {children}

      <AttachmentsPanel step={step} report={report} update={update} upload={upload} />
    </div>
  );
}
