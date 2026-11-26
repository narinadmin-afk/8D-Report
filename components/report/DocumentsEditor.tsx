"use client";

import { DOC_TYPES } from "@/lib/constants";
import type { PreventiveDocument } from "@/lib/types";
import { uid } from "@/lib/utils";
import { CheckIcon, FileIcon, PlusIcon, TrashIcon } from "../ui/icons";

export function DocumentsEditor({
  documents,
  onChange,
}: {
  documents: PreventiveDocument[];
  onChange: (documents: PreventiveDocument[]) => void;
}) {
  const add = () => {
    onChange([
      ...documents,
      {
        id: uid("doc"),
        docType: "Control Plan",
        docNo: "",
        revision: "",
        owner: "",
        updated: false,
        note: "",
      },
    ]);
  };

  const patch = (id: string, value: Partial<PreventiveDocument>) => {
    onChange(documents.map((doc) => (doc.id === id ? { ...doc, ...value } : doc)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">
          เอกสารมาตรฐาน <span className="text-slate-400">({documents.length} รายการ)</span>
        </h3>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          <PlusIcon className="h-3.5 w-3.5" /> เพิ่มเอกสาร
        </button>
      </div>

      {documents.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          ยังไม่มีรายการเอกสาร — เพิ่ม Control Plan, PFMEA, WI หรือมาตรฐานการตรวจที่ต้องอัปเดต
        </p>
      ) : null}

      {documents.map((doc, index) => (
        <div key={doc.id} className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <FileIcon className="h-3.5 w-3.5 text-slate-400" /> เอกสาร #{index + 1}
              {doc.updated ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  <CheckIcon className="h-2.5 w-2.5" /> อัปเดตแล้ว
                </span>
              ) : null}
            </span>
            <button
              type="button"
              onClick={() => onChange(documents.filter((item) => item.id !== doc.id))}
              className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              title="ลบเอกสาร"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-2.5 p-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="label-base">ประเภทเอกสาร</label>
              <select
                className="input-base"
                value={doc.docType}
                onChange={(e) => patch(doc.id, { docType: e.target.value })}
              >
                {DOC_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">เลขเอกสาร *</label>
              <input
                className="input-base"
                value={doc.docNo}
                placeholder="เช่น CP-WLD-014"
                onChange={(e) => patch(doc.id, { docNo: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">Revision *</label>
              <input
                className="input-base"
                value={doc.revision}
                placeholder="เช่น Rev.05"
                onChange={(e) => patch(doc.id, { revision: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">ผู้รับผิดชอบ</label>
              <input
                className="input-base"
                value={doc.owner}
                placeholder="ชื่อผู้ดูแลเอกสาร"
                onChange={(e) => patch(doc.id, { owner: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="label-base">รายละเอียดการแก้ไข</label>
              <input
                className="input-base"
                value={doc.note}
                placeholder="เช่น เพิ่มจุดตรวจกระแสเชื่อมและความถี่รายล็อต"
                onChange={(e) => patch(doc.id, { note: e.target.value })}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2 lg:col-span-4">
              <input
                type="checkbox"
                checked={doc.updated}
                onChange={(e) => patch(doc.id, { updated: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              อัปเดตเอกสารและเผยแพร่เรียบร้อยแล้ว
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}
