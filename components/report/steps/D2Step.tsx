"use client";

import { StepLayout } from "../StepLayout";
import type { StepProps } from "../types";

const fields: {
  key: "what" | "where" | "when" | "whyNot" | "who" | "how" | "howMuch";
  label: string;
  placeholder: string;
  required?: boolean;
  wide?: boolean;
}[] = [
  {
    key: "what",
    label: "What — เกิดอะไรขึ้น",
    placeholder: "อธิบายลักษณะของเสีย/ข้อบกพร่องที่พบ",
    required: true,
    wide: true,
  },
  {
    key: "where",
    label: "Where — เกิดที่ไหน",
    placeholder: "สถานี/ไลน์/แผนก/ตำแหน่งบนชิ้นงาน",
    required: true,
  },
  {
    key: "when",
    label: "When — เกิดเมื่อไร",
    placeholder: "วันที่ เวลา กะ และความถี่ที่พบ",
    required: true,
  },
  {
    key: "who",
    label: "Who — ใครพบ / ใครเกี่ยวข้อง",
    placeholder: "ผู้พบ ผู้ปฏิบัติงาน ลูกค้าที่แจ้ง",
    required: true,
  },
  {
    key: "whyNot",
    label: "Why Not — ทำไมจึงตรวจไม่พบ",
    placeholder: "เหตุผลที่ของเสียหลุดการตรวจหรือไม่ถูกตรวจจับ",
  },
  {
    key: "how",
    label: "How — พบได้อย่างไร / จำนวนเท่าไร",
    placeholder: "วิธีตรวจที่พบ จำนวนของเสียต่อจำนวนที่ตรวจ",
    required: true,
  },
  {
    key: "howMuch",
    label: "How Much — ผลกระทบมากน้อยเพียงไร",
    placeholder: "มูลค่า ความเสี่ยง จำนวนที่ได้รับผลกระทบ",
  },
];

export function D2Step({ report, update, upload }: StepProps) {
  return (
    <StepLayout step="D2" report={report} update={update} upload={upload}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key} className={field.wide ? "sm:col-span-2" : ""}>
              <label className="label-base">
                {field.label} {field.required ? <span className="text-rose-500">*</span> : null}
              </label>
              <textarea
                rows={field.wide ? 2 : 2}
                className="input-base resize-y"
                value={report.d2[field.key]}
                placeholder={field.placeholder}
                onChange={(e) =>
                  update((draft) => ({
                    ...draft,
                    d2: { ...draft.d2, [field.key]: e.target.value },
                  }))
                }
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4">
          <label className="label-base text-brand-900">
            สรุป Problem Statement <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="input-base bg-white"
            value={report.d2.problemStatement}
            placeholder="ระบุปัญหาเป็นข้อความเดียวที่ชัดเจน: อะไร เกิดขึ้นที่ไหน เมื่อไร มากน้อยเพียงใด และผลกระทบ"
            onChange={(e) =>
              update((draft) => ({
                ...draft,
                d2: { ...draft.d2, problemStatement: e.target.value },
              }))
            }
          />
          <p className="mt-1.5 text-[11px] text-brand-800">
            เคล็ดลับ: ใช้ข้อมูลจริงและหลีกเลี่ยงการระบุสาเหตุในประโยคปัญหา
          </p>
        </div>
      </div>
    </StepLayout>
  );
}
