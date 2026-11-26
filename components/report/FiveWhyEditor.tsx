"use client";

import type { FiveWhyChain } from "@/lib/types";

export function FiveWhyEditor({
  title,
  subtitle,
  tone,
  chain,
  onChange,
}: {
  title: string;
  subtitle: string;
  tone: "amber" | "rose";
  chain: FiveWhyChain;
  onChange: (chain: FiveWhyChain) => void;
}) {
  const accent =
    tone === "amber"
      ? "border-amber-200 bg-amber-50/50 text-amber-900"
      : "border-rose-200 bg-rose-50/50 text-rose-900";

  const patchWhy = (index: number, value: string) => {
    const whys = [...chain.whys];
    whys[index] = value;
    onChange({ ...chain, whys });
  };

  return (
    <div className={`rounded-xl border p-4 ${accent}`}>
      <div className="mb-3">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="text-[11px] opacity-80">{subtitle}</p>
      </div>

      <label className="label-base text-current">ปัญหา / อาการที่วิเคราะห์</label>
      <input
        className="input-base mb-3"
        value={chain.problem}
        placeholder={
          tone === "amber" ? "ทำไมปัญหานี้จึงเกิดขึ้น" : "ทำไมของเสียจึงหลุดถึงลูกค้า"
        }
        onChange={(e) => onChange({ ...chain, problem: e.target.value })}
      />

      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((step, index) => (
          <div key={step} className="flex items-start gap-2">
            <span className="mt-2 w-12 shrink-0 text-[11px] font-bold uppercase opacity-70">
              Why {step}
            </span>
            <input
              className="input-base"
              value={chain.whys[index] ?? ""}
              placeholder={
                index === 0
                  ? "เพราะ..."
                  : index === 4
                    ? "สาเหตุระดับระบบ/กระบวนการ..."
                    : "ดังนั้น..."
              }
              onChange={(e) => patchWhy(index, e.target.value)}
            />
          </div>
        ))}
      </div>

      <label className="label-base mt-3 text-current">สาเหตุต้นตอ (Root Cause) *</label>
      <textarea
        rows={2}
        className="input-base resize-y"
        value={chain.rootCause}
        placeholder="สรุปสาเหตุที่แท้จริงที่สามารถแก้ไขได้"
        onChange={(e) => onChange({ ...chain, rootCause: e.target.value })}
      />
    </div>
  );
}
