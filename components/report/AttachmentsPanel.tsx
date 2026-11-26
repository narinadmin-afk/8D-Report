"use client";

import { useRef, useState } from "react";
import { reportsRepository } from "@/lib/repository";
import { ACCEPTED_ATTACHMENT_TYPES } from "@/lib/repository/types";
import type { Attachment, Report, StepKey } from "@/lib/types";
import { PaperclipIcon, TrashIcon } from "../ui/icons";
import { formatBytes } from "./types";

export function AttachmentsPanel({
  step,
  report,
  update,
  upload,
}: {
  step: StepKey;
  report: Report;
  update: (updater: (draft: Report) => Report) => void;
  upload: (file: File, step: StepKey) => Promise<Attachment>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attachments = report.attachments.filter((item) => item.step === step);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded: Attachment[] = [];
      for (const file of Array.from(files)) {
        const attachment = await upload(file, step);
        uploaded.push(attachment);
      }
      update((draft) => ({
        ...draft,
        attachments: [...draft.attachments, ...uploaded],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดไฟล์ไม่สำเร็จ");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAttachment = async (attachment: Attachment) => {
    setError(null);
    setRemovingId(attachment.id);
    try {
      // ลบที่เก็บถาวรก่อน แล้วค่อยเอาออกจากฟอร์ม — ถ้าลบไม่สำเร็จไฟล์จะยังอยู่ให้กดซ้ำ
      await reportsRepository.removeAttachment?.(attachment);
      update((draft) => ({
        ...draft,
        attachments: draft.attachments.filter((item) => item.id !== attachment.id),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบไฟล์แนบไม่สำเร็จ");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <PaperclipIcon className="h-4 w-4 text-slate-400" />
          ไฟล์แนบ / รูปภาพประกอบ {step}
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200">
            {attachments.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          {busy ? "กำลังอัปโหลด..." : "+ เพิ่มไฟล์"}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_ATTACHMENT_TYPES}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error ? <p className="mt-2 text-xs font-medium text-rose-600">{error}</p> : null}

      {attachments.length === 0 ? (
        <p className="mt-2 text-[11px] text-slate-400">
          รองรับรูปภาพ, PDF, Word, Excel ขนาดไม่เกิน 4 MB ต่อไฟล์
        </p>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {attachments.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2"
            >
              {file.type.startsWith("image/") ? (
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={file.url} alt={file.name} className="h-full w-full object-cover" />
                </a>
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold uppercase text-slate-500">
                  {file.name.split(".").pop()?.slice(0, 4) ?? "FILE"}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-xs font-medium text-slate-800 hover:text-brand-600"
                  title={file.name}
                >
                  {file.name}
                </a>
                <span className="text-[10px] text-slate-400">{formatBytes(file.size)}</span>
              </div>
              <button
                type="button"
                onClick={() => void removeAttachment(file)}
                disabled={removingId === file.id}
                title="ลบไฟล์แนบ"
                className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
