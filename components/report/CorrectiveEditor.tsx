"use client";

import { useId } from "react";
import { CORRECTIVE_STATUS_LABELS } from "@/lib/constants";
import type { CorrectiveAction, CorrectiveStatus } from "@/lib/types";
import { uid } from "@/lib/utils";
import { LayersIcon, PlusIcon, TrashIcon } from "../ui/icons";

export function CorrectiveEditor({
  actions,
  rootCauseOptions,
  onChange,
}: {
  actions: CorrectiveAction[];
  rootCauseOptions: string[];
  onChange: (actions: CorrectiveAction[]) => void;
}) {
  const listId = useId();

  const add = () => {
    onChange([
      ...actions,
      {
        id: uid("pca"),
        rootCauseRef: rootCauseOptions[0] ?? "",
        action: "",
        owner: "",
        dueDate: "",
        testPlan: "",
        status: "planned",
      },
    ]);
  };

  const patch = (id: string, value: Partial<CorrectiveAction>) => {
    onChange(actions.map((action) => (action.id === id ? { ...action, ...value } : action)));
  };

  const remove = (id: string) => onChange(actions.filter((action) => action.id !== id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">
          มาตรการแก้ไขถาวร (PCA) <span className="text-slate-400">({actions.length} รายการ)</span>
        </h3>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          <PlusIcon className="h-3.5 w-3.5" /> เพิ่มมาตรการ
        </button>
      </div>

      <datalist id={listId}>
        {rootCauseOptions.map((cause) => (
          <option key={cause} value={cause} />
        ))}
      </datalist>

      {actions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          ยังไม่มีมาตรการแก้ไข — แต่ละมาตรการต้องอ้างอิงสาเหตุจาก D4
        </p>
      ) : null}

      {actions.map((action, index) => (
        <div key={action.id} className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <LayersIcon className="h-3.5 w-3.5 text-slate-400" /> PCA-{index + 1}
            </span>
            <div className="flex items-center gap-2">
              <select
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                value={action.status}
                onChange={(e) => patch(action.id, { status: e.target.value as CorrectiveStatus })}
              >
                {Object.entries(CORRECTIVE_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => remove(action.id)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                title="ลบมาตรการ"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="grid gap-2.5 p-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-base">อ้างอิงสาเหตุจาก D4 *</label>
              <input
                className="input-base"
                list={listId}
                value={action.rootCauseRef}
                placeholder="เลือกหรือพิมพ์สาเหตุที่ผูกกับมาตรการนี้"
                onChange={(e) => patch(action.id, { rootCauseRef: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-base">มาตรการแก้ไขถาวร *</label>
              <textarea
                rows={2}
                className="input-base resize-y"
                value={action.action}
                placeholder="ระบุสิ่งที่เปลี่ยนแปลงอย่างถาวร (เครื่องจักร เอกสาร ระบบ ฯลฯ)"
                onChange={(e) => patch(action.id, { action: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">ผู้รับผิดชอบ</label>
              <input
                className="input-base"
                value={action.owner}
                placeholder="ชื่อผู้รับผิดชอบ"
                onChange={(e) => patch(action.id, { owner: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">กำหนดเสร็จ</label>
              <input
                type="date"
                className="input-base"
                value={action.dueDate?.slice(0, 10) ?? ""}
                onChange={(e) => patch(action.id, { dueDate: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-base">แผนทดสอบ / ทวนสอบ *</label>
              <textarea
                rows={2}
                className="input-base resize-y"
                value={action.testPlan}
                placeholder="เช่น ทดลอง 3 ล็อต ตรวจ 30 ชิ้น/ล็อต ต้องผ่าน ≥ 95%"
                onChange={(e) => patch(action.id, { testPlan: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
