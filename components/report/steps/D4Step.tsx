"use client";

import { FiveWhyEditor } from "../FiveWhyEditor";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D4Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D4" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <FiveWhyEditor
            title="สาเหตุต้นตอ (Occurrence Root Cause)"
            subtitle="ทำไมปัญหาจึงเกิดขึ้นในกระบวนการ"
            tone="amber"
            chain={report.d4.occurrence}
            onChange={(occurrence) =>
              update((draft) => ({ ...draft, d4: { ...draft.d4, occurrence } }))
            }
          />
          <FiveWhyEditor
            title="จุดหลุดรอด (Escape Point)"
            subtitle="ทำไมของเสียจึงหลุดถึงลูกค้า / ขั้นตอนถัดไป"
            tone="rose"
            chain={report.d4.escape}
            onChange={(escape) => update((draft) => ({ ...draft, d4: { ...draft.d4, escape } }))}
          />
        </div>

        <div>
          <label className="label-base">
            หลักฐานการยืนยันสาเหตุ <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d4.evidence}
            placeholder="เช่น ผลทดสอบ, ภาพถ่าย, ข้อมูลวัด, ผลการทดลองเปลี่ยนพารามิเตอร์, บันทึกเครื่องจักร"
            onChange={(e) =>
              update((draft) => ({ ...draft, d4: { ...draft.d4, evidence: e.target.value } }))
            }
          />
          <p className="mt-1 text-[11px] text-slate-500">
            สาเหตุต้องพิสูจน์ได้ด้วยข้อมูล ไม่ใช่การคาดเดา — แนบหลักฐานในไฟล์แนบ D4
          </p>
        </div>
      </div>
    </StepLayout>
  );
}
