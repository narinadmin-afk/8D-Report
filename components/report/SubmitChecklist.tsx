"use client";

import type { StepKey } from "@/lib/types";
import { AlertIcon, CloseIcon } from "../ui/icons";

export interface MissingGroup {
  key: StepKey;
  label: string;
  missing: string[];
}

export function SubmitChecklist({
  groups,
  onClose,
  onGoTo,
}: {
  groups: MissingGroup[];
  onClose: () => void;
  onGoTo: (step: StepKey) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 id="checklist-title" className="text-sm font-bold text-slate-900">
                ยังมีข้อมูลสำคัญไม่ครบถ้วน
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                กรุณากรอกข้อมูลในขั้นตอนต่อไปนี้ก่อนส่งอนุมัติ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="ปิด"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] space-y-2 overflow-y-auto px-5 py-4">
          {groups.map((group) => (
            <div
              key={group.key}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">{group.label}</span>
                <button
                  type="button"
                  onClick={() => onGoTo(group.key)}
                  className="rounded-md px-2 py-1 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50"
                >
                  ไปที่ขั้นตอน →
                </button>
              </div>
              <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-[11px] text-amber-800">
                {group.missing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            กลับไปแก้ไข
          </button>
        </div>
      </div>
    </div>
  );
}
