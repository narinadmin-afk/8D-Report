"use client";

import { ContainmentEditor } from "../ContainmentEditor";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D3Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D3" report={report} update={update} upload={upload}>
      <div className="space-y-3">
        <ContainmentEditor
          actions={report.d3.actions}
          onChange={(actions) =>
            update((draft) => ({ ...draft, d3: { ...draft.d3, actions } }))
          }
        />
        <div className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800 ring-1 ring-inset ring-amber-200">
          ต้องยืนยันว่าของเสียถูกกักกันครบทั้งในไลน์ คลังสินค้า และสต็อกที่ลูกค้า
          พร้อมบันทึกผลการคัดแยกเพื่อเป็นหลักฐาน
        </div>
      </div>
    </StepLayout>
  );
}
