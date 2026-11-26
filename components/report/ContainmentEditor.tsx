"use client";

import type { ContainmentAction } from "@/lib/types";
import { uid } from "@/lib/utils";
import { CheckIcon, PlusIcon, ShieldIcon, TrashIcon } from "../ui/icons";

export function ContainmentEditor({
  actions,
  onChange,
}: {
  actions: ContainmentAction[];
  onChange: (actions: ContainmentAction[]) => void;
}) {
  const add = () => {
    onChange([
      ...actions,
      {
        id: uid("ica"),
        location: "",
        method: "",
        responsible: "",
        startDate: "",
        verification: "",
        verified: false,
      },
    ]);
  };

  const patch = (id: string, value: Partial<ContainmentAction>) => {
    onChange(actions.map((action) => (action.id === id ? { ...action, ...value } : action)));
  };

  const remove = (id: string) => onChange(actions.filter((action) => action.id !== id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">
          มาตรการชั่วคราว (ICA) <span className="text-slate-400">({actions.length} รายการ)</span>
        </h3>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          <PlusIcon className="h-3.5 w-3.5" /> เพิ่มมาตรการ
        </button>
      </div>

      {actions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          ยังไม่มีมาตรการกักกัน — เพิ่มจุดกักกัน วิธีคัดแยก และผู้รับผิดชอบ
        </p>
      ) : null}

      {actions.map((action, index) => (
        <div key={action.id} className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <ShieldIcon className="h-3.5 w-3.5 text-slate-400" />
              ICA-{index + 1}
              {action.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  <CheckIcon className="h-2.5 w-2.5" /> ยืนยันแล้ว
                </span>
              ) : null}
            </span>
            <button
              type="button"
              onClick={() => remove(action.id)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              title="ลบมาตรการ"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-2.5 p-3 sm:grid-cols-2">
            <div>
              <label className="label-base">จุดกักกัน / สถานที่ *</label>
              <input
                className="input-base"
                value={action.location}
                placeholder="เช่น คลัง FG, WIP Line A"
                onChange={(e) => patch(action.id, { location: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">ผู้รับผิดชอบ</label>
              <input
                className="input-base"
                value={action.responsible}
                placeholder="ชื่อผู้รับผิดชอบ"
                onChange={(e) => patch(action.id, { responsible: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-base">วิธีคัดแยก / ตรวจ 100% *</label>
              <textarea
                rows={2}
                className="input-base resize-y"
                value={action.method}
                placeholder="เช่น คัดแยกด้วยสายตา 100% และติดป้าย HOLD ทุกกล่อง"
                onChange={(e) => patch(action.id, { method: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">วันที่เริ่มใช้</label>
              <input
                type="date"
                className="input-base"
                value={action.startDate?.slice(0, 10) ?? ""}
                onChange={(e) => patch(action.id, { startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">ผลยืนยันประสิทธิภาพ</label>
              <input
                className="input-base"
                value={action.verification}
                placeholder="เช่น ตรวจ 1,200 ชิ้น พบของเสีย 3 ชิ้น"
                onChange={(e) =>
                  patch(action.id, { verification: e.target.value, verified: e.target.value.length > 0 })
                }
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
