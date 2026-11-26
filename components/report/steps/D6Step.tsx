"use client";

import { VALIDATION_LABELS } from "@/lib/constants";
import type { ValidationStatus } from "@/lib/types";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

const statusStyles: Record<ValidationStatus, string> = {
  pending: "border-slate-300 bg-white text-slate-600",
  validated: "border-emerald-300 bg-emerald-50 text-emerald-700",
  not_effective: "border-rose-300 bg-rose-50 text-rose-700",
};

export function D6Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D6" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">
              วันที่เริ่มใช้จริง <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              className="input-base"
              value={report.d6.implementationDate?.slice(0, 10) ?? ""}
              onChange={(e) =>
                update((draft) => ({
                  ...draft,
                  d6: { ...draft.d6, implementationDate: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className="label-base">
              สถานะการทวนสอบ <span className="text-rose-500">*</span>
            </label>
            <div className="flex gap-2" role="radiogroup" aria-label="สถานะการทวนสอบ">
              {(Object.keys(VALIDATION_LABELS) as ValidationStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  role="radio"
                  aria-checked={report.d6.validationStatus === status}
                  onClick={() =>
                    update((draft) => ({
                      ...draft,
                      d6: { ...draft.d6, validationStatus: status },
                    }))
                  }
                  className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                    report.d6.validationStatus === status
                      ? statusStyles[status]
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {VALIDATION_LABELS[status]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <label className="label-base">
              ผลก่อนแก้ไข (Before) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              className="input-base resize-y bg-white"
              value={report.d6.beforeResult}
              placeholder="เช่น ของเสีย 0.84% (42/5,000) ค่าเฉลี่ยแรงดึง 3.1 kN"
              onChange={(e) =>
                update((draft) => ({
                  ...draft,
                  d6: { ...draft.d6, beforeResult: e.target.value },
                }))
              }
            />
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <label className="label-base">
              ผลหลังแก้ไข (After) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              className="input-base resize-y bg-white"
              value={report.d6.afterResult}
              placeholder="เช่น ของเสีย 0.00% (0/6,000) ค่าเฉลี่ยแรงดึง 5.2 kN"
              onChange={(e) =>
                update((draft) => ({
                  ...draft,
                  d6: { ...draft.d6, afterResult: e.target.value },
                }))
              }
            />
          </div>
        </div>

        <div>
          <label className="label-base">บันทึกผลการทวนสอบ / หมายเหตุ</label>
          <textarea
            rows={2}
            className="input-base resize-y"
            value={report.d6.validationNotes}
            placeholder="เช่น ทดสอบ 90 ชิ้นผ่านทั้งหมด, ติดตามผล 3 ล็อต"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d6: { ...draft.d6, validationNotes: e.target.value },
              }))
            }
          />
        </div>
      </div>
    </StepLayout>
  );
}
