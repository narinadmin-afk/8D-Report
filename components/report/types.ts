import type { Attachment, Report, StepKey } from "@/lib/types";

export interface StepProps {
  report: Report;
  update: (updater: (draft: Report) => Report) => void;
  upload: (file: File, step: StepKey) => Promise<Attachment>;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
