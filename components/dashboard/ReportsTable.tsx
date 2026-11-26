import Link from "next/link";
import {
  SEVERITY_LABELS,
  SEVERITY_STYLES,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/constants";
import type { Report } from "@/lib/types";
import {
  daysUntil,
  formatDate,
  getProgress,
  getStepStatuses,
  isOverdue,
} from "@/lib/utils";
import { Badge } from "../ui/Badge";
import { ProgressBar } from "../ui/ProgressBar";
import { AlertIcon, ArrowRightIcon, PrinterIcon } from "../ui/icons";

export function ReportsTable({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <AlertIcon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">ไม่พบรายงานที่ตรงกับเงื่อนไข</p>
          <p className="mt-1 text-xs text-slate-500">
            ลองปรับตัวกรอง หรือสร้างรายงาน 8D ใหม่เพื่อเริ่มต้น
          </p>
        </div>
        <Link
          href="/reports/new"
          className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          + สร้างรายงาน 8D ใหม่
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50/80">
          <tr>
            <th className="table-head">รายงาน</th>
            <th className="table-head">ลูกค้า / ชิ้นงาน</th>
            <th className="table-head">แผนก</th>
            <th className="table-head">ความรุนแรง</th>
            <th className="table-head">สถานะ</th>
            <th className="table-head">ความคืบหน้า</th>
            <th className="table-head">กำหนดส่ง</th>
            <th className="table-head">ผู้รับผิดชอบ</th>
            <th className="table-head text-right">จัดการ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {reports.map((report) => {
            const overdue = isOverdue(report);
            const remaining = daysUntil(report.header.dueDate);
            const progress = getProgress(report);
            const done = getStepStatuses(report).filter((s) => s.complete).length;
            return (
              <tr key={report.id} className="group transition hover:bg-slate-50/70">
                <td className="table-cell max-w-[280px]">
                  <Link href={`/reports/${report.id}`} className="block">
                    <span className="block font-mono text-xs font-semibold text-brand-700">
                      {report.header.reportNo}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm font-medium text-slate-900 group-hover:text-brand-700">
                      {report.header.title || "ยังไม่ได้ระบุหัวข้อปัญหา"}
                    </span>
                  </Link>
                </td>
                <td className="table-cell max-w-[200px]">
                  <span className="block text-sm text-slate-800">
                    {report.header.customer || "—"}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">
                    {report.header.partName || "—"}
                    {report.header.partNo ? ` · ${report.header.partNo}` : ""}
                  </span>
                </td>
                <td className="table-cell whitespace-nowrap text-xs">
                  {report.header.department || "—"}
                </td>
                <td className="table-cell">
                  <Badge className={SEVERITY_STYLES[report.header.severity]}>
                    {SEVERITY_LABELS[report.header.severity]}
                  </Badge>
                </td>
                <td className="table-cell">
                  <Badge className={STATUS_STYLES[report.header.status]}>
                    {STATUS_LABELS[report.header.status]}
                  </Badge>
                </td>
                <td className="table-cell w-[130px]">
                  <div className="flex items-center gap-2">
                    <ProgressBar
                      value={progress}
                      tone={progress === 100 ? "emerald" : "brand"}
                      className="w-16"
                    />
                    <span className="text-xs font-semibold text-slate-600">
                      {done}/9
                    </span>
                  </div>
                  <span className="mt-1 block text-[11px] text-slate-400">{progress}%</span>
                </td>
                <td className="table-cell whitespace-nowrap">
                  <span
                    className={`block text-xs font-medium ${
                      overdue ? "text-rose-600" : "text-slate-700"
                    }`}
                  >
                    {formatDate(report.header.dueDate)}
                  </span>
                  {overdue ? (
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-rose-500">
                      <AlertIcon className="h-3 w-3" /> เกิน {Math.abs(remaining ?? 0)} วัน
                    </span>
                  ) : remaining !== null && remaining <= 7 && report.header.status !== "closed" ? (
                    <span className="mt-0.5 block text-[11px] text-amber-600">
                      เหลือ {remaining} วัน
                    </span>
                  ) : null}
                </td>
                <td className="table-cell whitespace-nowrap text-xs">
                  {report.header.owner || "—"}
                </td>
                <td className="table-cell">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/reports/${report.id}/print`}
                      target="_blank"
                      title="พิมพ์ / Export PDF"
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <PrinterIcon className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/reports/${report.id}`}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
                    >
                      เปิด <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
