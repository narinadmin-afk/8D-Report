"use client";

import { TeamEditor } from "../TeamEditor";
import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

export function D1Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D1" report={report} update={update} upload={upload}>
      <div className="space-y-3">
        <TeamEditor
          team={report.d1.team}
          onChange={(team) => update((draft) => ({ ...draft, d1: { team } }))}
        />
        <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600 ring-1 ring-inset ring-slate-200">
          ทีมที่ดีควรมี Champion (ผู้สนับสนุนระดับบริหาร), Team Leader และตัวแทนจาก Quality,
          Production, Engineering อย่างน้อย 2 คน
        </div>
      </div>
    </StepLayout>
  );
}
