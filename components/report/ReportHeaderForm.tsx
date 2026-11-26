"use client";

import { CUSTOMERS, DEPARTMENTS, SEVERITY_LABELS, STATUS_LABELS, STATUS_STYLES } from "@/lib/constants";
import type { Report, Severity } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "../ui/Badge";

export function ReportHeaderForm({
  report,
  update,
}: {
  report: Report;
  update: (updater: (draft: Report) => Report) => void;
}) {
  const setHeader = (patch: Partial<Report["header"]>) =>
    update((draft) => ({ ...draft, header: { ...draft.header, ...patch } }));

  return (
    <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label className="label-base">เลขที่รายงาน</label>
        <input
          className="input-base bg-slate-50 font-mono text-sm font-semibold"
          value={report.header.reportNo}
          onChange={(e) => setHeader({ reportNo: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">สถานะรายงาน</label>
        <div className="flex h-[38px] items-center">
          <Badge className={STATUS_STYLES[report.header.status]}>
            {STATUS_LABELS[report.header.status]}
          </Badge>
          <span className="ml-2 text-[11px] text-slate-400">
            แก้ไขล่าสุด {formatDateTime(report.updatedAt)}
          </span>
        </div>
      </div>

      <div className="sm:col-span-2">
        <label className="label-base">
          หัวข้อปัญหา <span className="text-rose-500">*</span>
        </label>
        <input
          className="input-base"
          value={report.header.title}
          placeholder="สรุปปัญหาสั้น ๆ เช่น รอยร้าวบริเวณแนวเชื่อมชิ้นงาน Bracket"
          onChange={(e) => setHeader({ title: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">ลูกค้า</label>
        <input
          className="input-base"
          list="customer-options"
          value={report.header.customer}
          placeholder="ชื่อลูกค้า / Internal"
          onChange={(e) => setHeader({ customer: e.target.value })}
        />
        <datalist id="customer-options">
          {CUSTOMERS.map((customer) => (
            <option key={customer} value={customer} />
          ))}
        </datalist>
      </div>

      <div>
        <label className="label-base">แผนก</label>
        <select
          className="input-base"
          value={report.header.department}
          onChange={(e) => setHeader({ department: e.target.value })}
        >
          {DEPARTMENTS.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-base">ชื่อชิ้นงาน</label>
        <input
          className="input-base"
          value={report.header.partName}
          placeholder="เช่น Seat Bracket LH"
          onChange={(e) => setHeader({ partName: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">รหัสชิ้นงาน</label>
        <input
          className="input-base"
          value={report.header.partNo}
          placeholder="เช่น BRK-4410-L"
          onChange={(e) => setHeader({ partNo: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">Lot No.</label>
        <input
          className="input-base"
          value={report.header.lotNo}
          placeholder="เช่น LOT-2603-011"
          onChange={(e) => setHeader({ lotNo: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">สายการผลิต / กระบวนการ</label>
        <input
          className="input-base"
          value={report.header.lineProcess}
          placeholder="เช่น Line A / MIG Welding"
          onChange={(e) => setHeader({ lineProcess: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">จำนวนของเสีย</label>
        <input
          type="number"
          min={0}
          className="input-base"
          value={report.header.defectQty}
          onChange={(e) => setHeader({ defectQty: Number(e.target.value) })}
        />
      </div>

      <div>
        <label className="label-base">จำนวนที่ตรวจ / ผลิต</label>
        <input
          type="number"
          min={0}
          className="input-base"
          value={report.header.inspectedQty}
          onChange={(e) => setHeader({ inspectedQty: Number(e.target.value) })}
        />
      </div>

      <div>
        <label className="label-base">ผู้รับผิดชอบ / หัวหน้าทีม</label>
        <input
          className="input-base"
          value={report.header.owner}
          placeholder="ชื่อผู้รับผิดชอบหลัก"
          onChange={(e) => setHeader({ owner: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">
          กำหนดส่ง (Due Date) <span className="text-rose-500">*</span>
        </label>
        <input
          type="date"
          className="input-base"
          value={report.header.dueDate?.slice(0, 10) ?? ""}
          onChange={(e) => setHeader({ dueDate: e.target.value })}
        />
      </div>

      <div>
        <label className="label-base">ความรุนแรง</label>
        <select
          className="input-base"
          value={report.header.severity}
          onChange={(e) => {
            const severity = e.target.value as Severity;
            update((draft) => ({
              ...draft,
              header: { ...draft.header, severity },
              d0: { ...draft.d0, severity },
            }));
          }}
        >
          {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
