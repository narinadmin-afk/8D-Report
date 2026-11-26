"use client";

import { CorrectiveEditor } from "../CorrectiveEditor";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D5Step({ report, update, upload }: StepProps) {
  const rootCauseOptions = [
    report.d4.occurrence.rootCause,
    report.d4.escape.rootCause,
  ].filter((cause) => cause.trim().length > 0);

  return (
    <StepLayout step="D5" report={report} update={update} upload={upload}>
      <div className="space-y-3">
        <CorrectiveEditor
          actions={report.d5.actions}
          rootCauseOptions={rootCauseOptions}
          onChange={(actions) =>
            update((draft) => ({ ...draft, d5: { ...draft.d5, actions } }))
          }
        />
        <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600 ring-1 ring-inset ring-slate-200">
          ทุกมาตรการต้องตอบโจทย์สาเหตุใน D4 อย่างน้อยหนึ่งข้อ และต้องมีแผนทดสอบที่วัดผลได้
          ก่อนย้ายไป D6
        </div>
      </div>
    </StepLayout>
  );
}
