"use client";

import { DECISION_LABELS, STATUS_LABELS, STATUS_STYLES } from "@/lib/constants";
import type { ApprovalDecision } from "@/lib/types";
import { Badge } from "../../ui/Badge";
import { CheckIcon, ShieldIcon } from "../../ui/icons";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D8Step({
  report,
  update,
  upload,
  onRequestClose,
}: StepProps & { onRequestClose: () => void }) {
  const approval = report.d8.approval;
  const canClose =
    report.header.status === "pending_approval" && approval.decision === "approved";

  return (
    <StepLayout step="D8" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <div>
          <label className="label-base">
            สรุปผลลัพธ์ <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d8.summary}
            placeholder="สรุปผลการแก้ไข ผลลัพธ์เชิงตัวเลข และการยอมรับจากลูกค้า"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d8: { ...draft.d8, summary: e.target.value },
              }))
            }
          />
        </div>

        <div>
          <label className="label-base">
            บทเรียนที่ได้รับ (Lesson Learned) <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d8.lessonsLearned}
            placeholder="สิ่งที่ทีมเรียนรู้ และจะนำไปปรับใช้กับงานหรือไลน์อื่นอย่างไร"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d8: { ...draft.d8, lessonsLearned: e.target.value },
              }))
            }
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <ShieldIcon className="h-4 w-4 text-slate-500" /> การอนุมัติและปิดรายงาน
            </h3>
            <Badge className={STATUS_STYLES[report.header.status]}>
              {STATUS_LABELS[report.header.status]}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-base">
                ชื่อผู้อนุมัติ <span className="text-rose-500">*</span>
              </label>
              <input
                className="input-base"
                value={approval.approverName}
                placeholder="เช่น วิภา ศรีทอง (Plant Manager)"
                onChange={(e) =>
                  update((draft) => ({
                    ...draft,
                    d8: {
                      ...draft.d8,
                      approval: { ...draft.d8.approval, approverName: e.target.value },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="label-base">
                ผลการอนุมัติ <span className="text-rose-500">*</span>
              </label>
              <select
                className="input-base"
                value={approval.decision}
                onChange={(e) =>
                  update((draft) => ({
                    ...draft,
                    d8: {
                      ...draft.d8,
                      approval: {
                        ...draft.d8.approval,
                        decision: e.target.value as ApprovalDecision,
                        approvedAt:
                          e.target.value === "approved"
                            ? draft.d8.approval.approvedAt ?? new Date().toISOString()
                            : draft.d8.approval.approvedAt,
                      },
                    },
                  }))
                }
              >
                {Object.entries(DECISION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">วันที่ปิดงาน</label>
              <input
                type="date"
                className="input-base"
                value={approval.closureDate?.slice(0, 10) ?? ""}
                onChange={(e) =>
                  update((draft) => ({
                    ...draft,
                    d8: {
                      ...draft.d8,
                      approval: { ...draft.d8.approval, closureDate: e.target.value },
                    },
                  }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-base">ความเห็นผู้อนุมัติ</label>
              <textarea
                rows={2}
                className="input-base resize-y"
                value={approval.comment}
                placeholder="ความเห็นหรือเงื่อนไขเพิ่มเติมในการปิดรายงาน"
                onChange={(e) =>
                  update((draft) => ({
                    ...draft,
                    d8: {
                      ...draft.d8,
                      approval: { ...draft.d8.approval, comment: e.target.value },
                    },
                  }))
                }
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
            <p className="text-[11px] text-slate-500">
              {report.header.status === "closed"
                ? `รายงานปิดเมื่อ ${approval.closureDate || report.closedAt?.slice(0, 10) || "-"} โดย ${approval.approverName || "-"}`
                : approval.decision === "approved"
                  ? "พร้อมปิดรายงาน — ระบบจะตรวจสอบความครบถ้วนของ D0–D8 อีกครั้ง"
                  : "ต้องส่งรายงานเพื่ออนุมัติ (Pending Approval) และเลือกผลอนุมัติก่อนปิดงาน"}
            </p>
            <button
              type="button"
              onClick={onRequestClose}
              disabled={!canClose}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckIcon className="h-3.5 w-3.5" /> อนุมัติและปิดรายงาน
            </button>
          </div>
        </div>
      </div>
    </StepLayout>
  );
}
