"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CORRECTIVE_STATUS_LABELS,
  DECISION_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  STEPS,
  VALIDATION_LABELS,
} from "@/lib/constants";
import { reportsRepository } from "@/lib/repository";
import type { Report, StepKey } from "@/lib/types";
import { formatDate, getStepStatuses, isOverdue } from "@/lib/utils";
import { ArrowLeftIcon, PrinterIcon } from "../ui/icons";

function Val({ children }: { children: React.ReactNode }) {
  const empty =
    children === null ||
    children === undefined ||
    (typeof children === "string" && children.trim() === "");
  return <span>{empty ? "—" : children}</span>;
}

function Block({
  step,
  title,
  children,
  missing,
}: {
  step: StepKey;
  title: string;
  children: React.ReactNode;
  missing?: string[];
}) {
  return (
    <section className="print-section mb-3 break-inside-avoid rounded-lg border border-slate-200">
      <header className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5">
        <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-800">
          {step} — {title}
        </h2>
        {missing && missing.length > 0 ? (
          <span className="text-[9px] font-semibold text-amber-700">
            ข้อมูลไม่ครบ {missing.length} รายการ
          </span>
        ) : (
          <span className="text-[9px] font-semibold text-emerald-700">ครบถ้วน</span>
        )}
      </header>
      <div className="px-3 py-2 text-[10.5px] leading-relaxed text-slate-800">{children}</div>
    </section>
  );
}

function LabelValue({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="whitespace-pre-wrap">
        <Val>{children}</Val>
      </p>
    </div>
  );
}

export function PrintView({ reportId }: { reportId: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    reportsRepository
      .get(reportId)
      .then((data) => {
        if (!active) return;
        if (!data) throw new Error("ไม่พบรายงาน");
        setReport(data);
        document.title = `${data.header.reportNo} — 8D Report`;
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reportId]);

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">กำลังโหลดรายงาน...</div>;
  }

  if (!report) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm font-semibold text-slate-800">{error ?? "ไม่พบรายงาน"}</p>
        <Link href="/" className="mt-3 inline-block text-xs font-semibold text-brand-600">
          กลับ Dashboard
        </Link>
      </div>
    );
  }

  const statuses = getStepStatuses(report);
  const totalWhys = report.d4.occurrence.whys.filter((w) => w.trim()).length;
  const attachmentSteps = Array.from(
    new Set(report.attachments.map((file) => file.step)),
  ) as StepKey[];

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/reports/${report.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" /> กลับไปหน้าแก้ไข
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">
            เลือก &quot;Save as PDF&quot; ในหน้าต่างพิมพ์เพื่อ export เป็นไฟล์ PDF
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <PrinterIcon className="h-4 w-4" /> พิมพ์ / บันทึก PDF
          </button>
        </div>
      </div>

      <article className="print-page mx-auto max-w-[900px] bg-white p-6 shadow-card sm:p-8">
        <header className="mb-3 border-b-2 border-slate-800 pb-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                8D Problem Solving Report
              </p>
              <h1 className="mt-0.5 text-xl font-bold text-slate-900">
                {report.header.title || "รายงานแก้ไขปัญหาคุณภาพ"}
              </h1>
              <p className="mt-0.5 font-mono text-xs font-semibold text-slate-600">
                {report.header.reportNo}
              </p>
            </div>
            <div className="text-right text-[10px] text-slate-600">
              <p>
                <span className="font-semibold">สถานะ:</span>{" "}
                {STATUS_LABELS[report.header.status]}
              </p>
              <p>
                <span className="font-semibold">ความรุนแรง:</span>{" "}
                {SEVERITY_LABELS[report.header.severity]}
              </p>
              <p>
                <span className="font-semibold">กำหนดส่ง:</span>{" "}
                {formatDate(report.header.dueDate)}
                {isOverdue(report) ? " (เกินกำหนด)" : ""}
              </p>
              <p>
                <span className="font-semibold">พิมพ์เมื่อ:</span>{" "}
                {new Date().toLocaleDateString("th-TH")}
              </p>
            </div>
          </div>
        </header>

        <section className="mb-3 grid grid-cols-4 gap-x-4 gap-y-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[10px] print-grid-2">
          <LabelValue label="ลูกค้า">{report.header.customer}</LabelValue>
          <LabelValue label="แผนก">{report.header.department}</LabelValue>
          <LabelValue label="ชิ้นงาน / รหัส">
            {report.header.partName} {report.header.partNo ? `(${report.header.partNo})` : ""}
          </LabelValue>
          <LabelValue label="Lot No.">{report.header.lotNo}</LabelValue>
          <LabelValue label="สายการผลิต / กระบวนการ">
            {report.header.lineProcess}
          </LabelValue>
          <LabelValue label="ของเสีย / จำนวนที่ตรวจ">
            {report.header.defectQty} / {report.header.inspectedQty}
          </LabelValue>
          <LabelValue label="ผู้รับผิดชอบ">{report.header.owner}</LabelValue>
          <LabelValue label="ทีม (D1)">{report.d1.team.length} คน</LabelValue>
        </section>

        <Block step="D0" title={STEPS[0].title} missing={statuses[0].missing}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <LabelValue label="อาการปัญหาเบื้องต้น" wide>
              {report.d0.symptom}
            </LabelValue>
            <LabelValue label="ความรุนแรง">{SEVERITY_LABELS[report.d0.severity]}</LabelValue>
            <LabelValue label="ความเร่งด่วน">{report.d0.urgency}</LabelValue>
            <LabelValue label="มาตรการฉุกเฉินเบื้องต้น" wide>
              {report.d0.initialAction}
            </LabelValue>
          </div>
        </Block>

        <Block step="D1" title={STEPS[1].title} missing={statuses[1].missing}>
          <table className="w-full border border-slate-300 text-[10px]">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-2 py-1 text-left">ชื่อ-นามสกุล</th>
                <th className="border border-slate-300 px-2 py-1 text-left">บทบาท</th>
                <th className="border border-slate-300 px-2 py-1 text-left">แผนก</th>
                <th className="border border-slate-300 px-2 py-1 text-left">หน้าที่รับผิดชอบ</th>
              </tr>
            </thead>
            <tbody>
              {report.d1.team.map((member) => (
                <tr key={member.id}>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{member.name}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">{member.role}</td>
                  <td className="border border-slate-300 px-2 py-1">{member.department}</td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{member.responsibility}</Val>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>

        <Block step="D2" title={STEPS[2].title} missing={statuses[2].missing}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <LabelValue label="What" wide>
              {report.d2.what}
            </LabelValue>
            <LabelValue label="Where">{report.d2.where}</LabelValue>
            <LabelValue label="When">{report.d2.when}</LabelValue>
            <LabelValue label="Who">{report.d2.who}</LabelValue>
            <LabelValue label="Why Not">{report.d2.whyNot}</LabelValue>
            <LabelValue label="How">{report.d2.how}</LabelValue>
            <LabelValue label="How Much">{report.d2.howMuch}</LabelValue>
            <LabelValue label="Problem Statement" wide>
              {report.d2.problemStatement}
            </LabelValue>
          </div>
        </Block>

        <Block step="D3" title={STEPS[3].title} missing={statuses[3].missing}>
          <table className="w-full border border-slate-300 text-[10px]">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-2 py-1 text-left">จุดกักกัน</th>
                <th className="border border-slate-300 px-2 py-1 text-left">วิธีคัดแยก / ตรวจ 100%</th>
                <th className="border border-slate-300 px-2 py-1 text-left">ผู้รับผิดชอบ</th>
                <th className="border border-slate-300 px-2 py-1 text-left">เริ่มใช้</th>
                <th className="border border-slate-300 px-2 py-1 text-left">ผลยืนยัน</th>
              </tr>
            </thead>
            <tbody>
              {report.d3.actions.map((action) => (
                <tr key={action.id}>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.location}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.method}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.responsible}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {formatDate(action.startDate)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.verification}</Val>
                    {action.verified ? " ✓" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>

        <Block step="D4" title={STEPS[4].title} missing={statuses[4].missing}>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["Occurrence Root Cause", report.d4.occurrence],
                ["Escape Point", report.d4.escape],
              ] as const
            ).map(([label, chain]) => (
              <div key={label} className="rounded border border-slate-200 p-2">
                <p className="mb-1 text-[10px] font-bold text-slate-700">{label}</p>
                {chain.whys.map((why, index) =>
                  why.trim() ? (
                    <p key={index} className="text-[9.5px]">
                      <span className="font-semibold">Why {index + 1}:</span> {why}
                    </p>
                  ) : null,
                )}
                <p className="mt-1 text-[10px]">
                  <span className="font-bold">Root Cause:</span>{" "}
                  <Val>{chain.rootCause}</Val>
                </p>
              </div>
            ))}
          </div>
          <div className="mt-2">
            <LabelValue label="หลักฐานการยืนยันสาเหตุ">{report.d4.evidence}</LabelValue>
          </div>
          <p className="mt-1 text-[9px] text-slate-500">
            จำนวน Why ที่กรอก: {totalWhys} / 10
          </p>
        </Block>

        <Block step="D5" title={STEPS[5].title} missing={statuses[5].missing}>
          <table className="w-full border border-slate-300 text-[10px]">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-2 py-1 text-left">สาเหตุอ้างอิง</th>
                <th className="border border-slate-300 px-2 py-1 text-left">มาตรการแก้ไขถาวร</th>
                <th className="border border-slate-300 px-2 py-1 text-left">ผู้รับผิดชอบ</th>
                <th className="border border-slate-300 px-2 py-1 text-left">กำหนดเสร็จ</th>
                <th className="border border-slate-300 px-2 py-1 text-left">แผนทดสอบ</th>
                <th className="border border-slate-300 px-2 py-1 text-left">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {report.d5.actions.map((action) => (
                <tr key={action.id}>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.rootCauseRef}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.action}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.owner}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {formatDate(action.dueDate)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{action.testPlan}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {CORRECTIVE_STATUS_LABELS[action.status]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>

        <Block step="D6" title={STEPS[6].title} missing={statuses[6].missing}>
          <div className="grid grid-cols-2 gap-3">
            <LabelValue label="วันที่เริ่มใช้จริง">
              {formatDate(report.d6.implementationDate)}
            </LabelValue>
            <LabelValue label="สถานะการทวนสอบ">
              {VALIDATION_LABELS[report.d6.validationStatus]}
            </LabelValue>
            <LabelValue label="ผลก่อนแก้ไข">{report.d6.beforeResult}</LabelValue>
            <LabelValue label="ผลหลังแก้ไข">{report.d6.afterResult}</LabelValue>
            <LabelValue label="หมายเหตุ / ผลทวนสอบ" wide>
              {report.d6.validationNotes}
            </LabelValue>
          </div>
        </Block>

        <Block step="D7" title={STEPS[7].title} missing={statuses[7].missing}>
          <table className="w-full border border-slate-300 text-[10px]">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-2 py-1 text-left">ประเภทเอกสาร</th>
                <th className="border border-slate-300 px-2 py-1 text-left">เลขเอกสาร</th>
                <th className="border border-slate-300 px-2 py-1 text-left">Revision</th>
                <th className="border border-slate-300 px-2 py-1 text-left">ผู้รับผิดชอบ</th>
                <th className="border border-slate-300 px-2 py-1 text-left">รายละเอียด</th>
                <th className="border border-slate-300 px-2 py-1 text-left">อัปเดต</th>
              </tr>
            </thead>
            <tbody>
              {report.d7.documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="border border-slate-300 px-2 py-1">{doc.docType}</td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{doc.docNo}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{doc.revision}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{doc.owner}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    <Val>{doc.note}</Val>
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {doc.updated ? "✓" : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {report.d7.otherActions ? (
            <p className="mt-1.5">
              <span className="font-semibold">มาตรการอื่น ๆ:</span> {report.d7.otherActions}
            </p>
          ) : null}
        </Block>

        <Block step="D8" title={STEPS[8].title} missing={statuses[8].missing}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <LabelValue label="สรุปผลลัพธ์" wide>
              {report.d8.summary}
            </LabelValue>
            <LabelValue label="บทเรียนที่ได้รับ (Lesson Learned)" wide>
              {report.d8.lessonsLearned}
            </LabelValue>
          </div>
          <div className="mt-2 rounded border border-slate-300 p-2">
            <p className="mb-1 text-[10px] font-bold">การอนุมัติ</p>
            <div className="grid grid-cols-4 gap-2 text-[10px]">
              <LabelValue label="ผู้อนุมัติ">{report.d8.approval.approverName}</LabelValue>
              <LabelValue label="ผลการอนุมัติ">
                {DECISION_LABELS[report.d8.approval.decision]}
              </LabelValue>
              <LabelValue label="วันที่ปิดงาน">
                {formatDate(report.d8.approval.closureDate)}
              </LabelValue>
              <LabelValue label="ความเห็น">{report.d8.approval.comment}</LabelValue>
            </div>
          </div>
        </Block>

        {report.attachments.length > 0 ? (
          <section className="print-section mb-3 rounded-lg border border-slate-200 px-3 py-2">
            <h2 className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-800">
              ไฟล์แนบและหลักฐาน ({report.attachments.length} ไฟล์)
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {report.attachments.map((file) => (
                <div key={file.id} className="rounded border border-slate-200 p-1.5">
                  {file.type.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={file.url}
                      alt={file.name}
                      className="mb-1 h-24 w-full rounded object-cover"
                    />
                  ) : null}
                  <p className="truncate text-[9px] font-medium text-slate-700">
                    [{file.step}] {file.name}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-1 text-[8.5px] text-slate-500">
              ไฟล์แนบในขั้นตอน: {attachmentSteps.join(", ")}
            </p>
          </section>
        ) : null}

        <section className="mt-6 grid grid-cols-3 gap-6 text-[10px]">
          <div>
            <p className="mb-8 text-slate-500">ผู้จัดทำ / Team Leader</p>
            <div className="border-t border-slate-400 pt-1">
              <p className="font-medium">{report.header.owner || report.d1.team[0]?.name || " "}</p>
              <p className="text-[9px] text-slate-500">วันที่ ______ / ______ / ______</p>
            </div>
          </div>
          <div>
            <p className="mb-8 text-slate-500">ผู้ตรวจสอบ / Quality</p>
            <div className="border-t border-slate-400 pt-1">
              <p className="font-medium">
                {report.d1.team.find((m) => m.role === "Quality")?.name ?? " "}
              </p>
              <p className="text-[9px] text-slate-500">วันที่ ______ / ______ / ______</p>
            </div>
          </div>
          <div>
            <p className="mb-8 text-slate-500">ผู้อนุมัติ / Approver</p>
            <div className="border-t border-slate-400 pt-1">
              <p className="font-medium">{report.d8.approval.approverName || " "}</p>
              <p className="text-[9px] text-slate-500">
                วันที่ {report.d8.approval.closureDate ? formatDate(report.d8.approval.closureDate) : "______ / ______ / ______"}
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-4 border-t border-slate-200 pt-1.5 text-[8.5px] text-slate-400">
          8D Report System · {report.header.reportNo} · พิมพ์จากระบบ 8D Report
        </footer>
      </article>
    </div>
  );
}
