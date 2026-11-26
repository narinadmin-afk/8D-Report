"use client";

import { DocumentsEditor } from "../DocumentsEditor";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D7Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D7" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <DocumentsEditor
          documents={report.d7.documents}
          onChange={(documents) =>
            update((draft) => ({ ...draft, d7: { ...draft.d7, documents } }))
          }
        />

        <div>
          <label className="label-base">มาตรการป้องกันการเกิดซ้ำอื่น ๆ</label>
          <textarea
            rows={3}
            className="input-base resize-y"
            value={report.d7.otherActions}
            placeholder="เช่น อบรมพนักงาน, เพิ่ม poka-yoke, ทบทวนแผนการบำรุงรักษา, กระจายบทเรียนให้ไลน์อื่น"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d7: { ...draft.d7, otherActions: e.target.value },
              }))
            }
          />
        </div>
      </div>
    </StepLayout>
  );
}
