import { STATUS_LABELS } from "@/lib/constants";
import type { ReportStatus } from "@/lib/types";
import { AlertIcon, CheckIcon, ChartIcon, ClockIcon, FileIcon } from "../ui/icons";

export interface ReportCounts {
  draft: number;
  in_progress: number;
  pending_approval: number;
  closed: number;
  overdue: number;
}

type CardKey = "all" | ReportStatus | "overdue";

const cards: {
  key: CardKey;
  label: string;
  caption: string;
  icon: (props: { className?: string }) => React.ReactNode;
  accent: string;
  iconWrap: string;
}[] = [
  {
    key: "draft",
    label: STATUS_LABELS.draft,
    caption: "ยังไม่เริ่มดำเนินการ",
    icon: FileIcon,
    accent: "text-slate-700",
    iconWrap: "bg-slate-100 text-slate-500",
  },
  {
    key: "in_progress",
    label: STATUS_LABELS.in_progress,
    caption: "อยู่ระหว่างแก้ไข",
    icon: ClockIcon,
    accent: "text-amber-700",
    iconWrap: "bg-amber-50 text-amber-600",
  },
  {
    key: "pending_approval",
    label: STATUS_LABELS.pending_approval,
    caption: "รออนุมัติปิดรายงาน",
    icon: CheckIcon,
    accent: "text-violet-700",
    iconWrap: "bg-violet-50 text-violet-600",
  },
  {
    key: "closed",
    label: STATUS_LABELS.closed,
    caption: "ปิดรายงานแล้ว",
    icon: ChartIcon,
    accent: "text-emerald-700",
    iconWrap: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "overdue",
    label: "Overdue",
    caption: "เลยกำหนดส่ง",
    icon: AlertIcon,
    accent: "text-rose-700",
    iconWrap: "bg-rose-50 text-rose-600",
  },
];

export function SummaryCards({
  counts,
  active,
  onSelect,
}: {
  counts: ReportCounts;
  active: CardKey;
  onSelect: (key: CardKey) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = active === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelect(isActive ? "all" : card.key)}
            aria-pressed={isActive}
            className={`group flex flex-col rounded-xl border bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md ${
              isActive ? "border-brand-400 ring-2 ring-brand-100" : "border-slate-200"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">{card.label}</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconWrap}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <span className={`mt-2 text-3xl font-bold tracking-tight ${card.accent}`}>
              {counts[card.key as keyof ReportCounts]}
              <span className="ml-1 text-xs font-medium text-slate-400">รายการ</span>
            </span>
            <span className="mt-0.5 text-[11px] text-slate-500">{card.caption}</span>
          </button>
        );
      })}
    </div>
  );
}

export type { CardKey };
