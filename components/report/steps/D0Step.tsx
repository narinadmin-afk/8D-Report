"use client";

import { SEVERITY_LABELS } from "@/lib/constants";
import type { Severity } from "@/lib/types";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D0Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D0" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <div>
          <label className="label-base">
            อาการปัญหาเบื้องต้น <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d0.symptom}
            placeholder="อธิบายสิ่งที่พบจริง ระบุตำแหน่ง ขนาด และลักษณะของเสีย"
            onChange={(e) =>
              update((draft) => ({ ...draft, d0: { ...draft.d0, symptom: e.target.value } }))
            }
          />
          <p className="mt-1 text-[11px] text-slate-500">
            ควรสอดคล้องกับหัวข้อปัญหาและข้อมูลใน D2
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">ระดับความรุนแรง</label>
            <select
              className="input-base"
              value={report.d0.severity}
              onChange={(e) =>
                update((draft) => ({
                  ...draft,
                  d0: { ...draft.d0, severity: e.target.value as Severity },
                  header: { ...draft.header, severity: e.target.value as Severity },
                }))
              }
            >
              {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">
              ความเร่งด่วน / ข้อกำหนดลูกค้า <span className="text-rose-500">*</span>
            </label>
            <input
              className="input-base"
              value={report.d0.urgency}
              placeholder="เช่น ลูกค้าหยุดไลน์ ต้องส่งแผนภายใน 48 ชั่วโมง"
              onChange={(e) =>
                update((draft) => ({ ...draft, d0: { ...draft.d0, urgency: e.target.value } }))
              }
            />
          </div>
        </div>

        <div>
          <label className="label-base">
            มาตรการฉุกเฉินเบื้องต้น <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d0.initialAction}
            placeholder="เช่น กักกันล็อตที่พบ, หยุดส่งของ, แจ้งลูกค้าและคัดแยกที่ปลายทาง"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d0: { ...draft.d0, initialAction: e.target.value },
              }))
            }
          />
        </div>
      </div>
    </StepLayout>
  );
}
