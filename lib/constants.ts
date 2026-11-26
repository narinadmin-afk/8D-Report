import type {
  ApprovalDecision,
  CorrectiveStatus,
  ReportStatus,
  Severity,
  StepKey,
  StepMeta,
  TeamRole,
  ValidationStatus,
} from "./types";

export const STEPS: StepMeta[] = [
  {
    key: "D0",
    label: "D0",
    title: "Plan & Preparation",
    description: "เตรียมความพร้อม ทีม และมาตรการฉุกเฉินเบื้องต้น",
    requiredFields: ["อาการปัญหาเบื้องต้น", "ระดับความเร่งด่วน", "มาตรการฉุกเฉินเบื้องต้น"],
  },
  {
    key: "D1",
    label: "D1",
    title: "Team Formation",
    description: "จัดตั้งทีมข้ามสายงานพร้อมบทบาทและหน้าที่",
    requiredFields: ["สมาชิกทีมอย่างน้อย 2 คน"],
  },
  {
    key: "D2",
    label: "D2",
    title: "Problem Description",
    description: "อธิบายปัญหาด้วยหลัก 5W2H และสรุป Problem Statement",
    requiredFields: ["What", "Where", "When", "Who", "How", "Problem Statement"],
  },
  {
    key: "D3",
    label: "D3",
    title: "Interim Containment",
    description: "มาตรการชั่วคราวกักกันและคัดแยกของเสีย",
    requiredFields: ["มาตรการกักกันอย่างน้อย 1 รายการ", "ยืนยันประสิทธิภาพมาตรการ"],
  },
  {
    key: "D4",
    label: "D4",
    title: "Root Cause & Escape",
    description: "วิเคราะห์สาเหตุต้นตอและจุดหลุดรอดด้วย 5 Why",
    requiredFields: ["สาเหตุต้นตอ (Occurrence)", "จุดหลุดรอด (Escape)", "หลักฐานยืนยันสาเหตุ"],
  },
  {
    key: "D5",
    label: "D5",
    title: "Corrective Action",
    description: "มาตรการแก้ไขถาวรที่ผูกกับสาเหตุใน D4",
    requiredFields: ["มาตรการแก้ไขอย่างน้อย 1 รายการ", "แผนทดสอบ/ทวนสอบ"],
  },
  {
    key: "D6",
    label: "D6",
    title: "Implement & Validate",
    description: "นำมาตรการไปใช้และยืนยันผลลัพธ์ก่อน-หลัง",
    requiredFields: ["วันที่เริ่มใช้จริง", "ผลก่อนแก้ไข", "ผลหลังแก้ไข", "สถานะการทวนสอบ"],
  },
  {
    key: "D7",
    label: "D7",
    title: "Prevent Recurrence",
    description: "อัปเดตเอกสารมาตรฐานและป้องกันการเกิดซ้ำ",
    requiredFields: ["อัปเดตเอกสารมาตรฐานอย่างน้อย 1 รายการ"],
  },
  {
    key: "D8",
    label: "D8",
    title: "Closure & Lessons Learned",
    description: "สรุปผล บทเรียน และอนุมัติปิดรายงาน",
    requiredFields: ["สรุปผลลัพธ์", "บทเรียนที่ได้รับ", "ชื่อผู้อนุมัติ", "ผลการอนุมัติ"],
  },
];

export const STATUS_LABELS: Record<ReportStatus, string> = {
  draft: "Draft",
  in_progress: "In Progress",
  pending_approval: "Pending Approval",
  closed: "Closed",
};

export const STATUS_STYLES: Record<ReportStatus, string> = {
  draft: "bg-slate-100 text-slate-700 ring-slate-200",
  in_progress: "bg-amber-50 text-amber-700 ring-amber-200",
  pending_approval: "bg-violet-50 text-violet-700 ring-violet-200",
  closed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: "ต่ำ",
  medium: "ปานกลาง",
  high: "สูง",
  critical: "วิกฤต",
};

export const SEVERITY_STYLES: Record<Severity, string> = {
  low: "bg-sky-50 text-sky-700 ring-sky-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  high: "bg-orange-50 text-orange-700 ring-orange-200",
  critical: "bg-rose-50 text-rose-700 ring-rose-200",
};

export const TEAM_ROLES: TeamRole[] = [
  "Champion",
  "Team Leader",
  "Quality",
  "Production",
  "Engineering",
  "Supplier",
  "Other",
];

export const DEPARTMENTS = [
  "Production",
  "Quality",
  "Engineering",
  "Supply Chain",
  "Warehouse",
  "Customer Service",
];

export const CUSTOMERS = [
  "Toyota Motor",
  "Honda Trading",
  "Denso Thailand",
  "Sony Semiconductor",
  "Panasonic Solutions",
  "Internal",
];

export const VALIDATION_LABELS: Record<ValidationStatus, string> = {
  pending: "รอทวนสอบ",
  validated: "ทวนสอบผ่าน",
  not_effective: "ยังไม่ได้ผล",
};

export const CORRECTIVE_STATUS_LABELS: Record<CorrectiveStatus, string> = {
  planned: "วางแผน",
  in_progress: "กำลังดำเนินการ",
  done: "เสร็จสิ้น",
};

export const DECISION_LABELS: Record<ApprovalDecision, string> = {
  pending: "รออนุมัติ",
  approved: "อนุมัติ / ปิดรายงาน",
  rejected: "ตีกลับให้แก้ไข",
};

export const DOC_TYPES = [
  "Control Plan",
  "PFMEA",
  "Work Instruction (WI)",
  "มาตรฐานการตรวจสอบ",
  "Standard Operating Procedure",
  "Drawing / Specification",
];

export const STEP_SHORT_HELP: Record<StepKey, string> = {
  D0: "ระบุอาการและมาตรการฉุกเฉินก่อนเริ่มทีม",
  D1: "ทีมควรมีตัวแทนจาก Quality, Production และ Engineering",
  D2: "ใช้ข้อมูลจริง ระบุจำนวนและขอบเขตของปัญหา",
  D3: "ยืนยันว่าของเสียถูกกักกันครบทั้งในไลน์ คลัง และลูกค้า",
  D4: "แยกสาเหตุที่ทำให้เกิด (Occurrence) และสาเหตุที่หลุดรอด (Escape)",
  D5: "ทุกมาตรการต้องอ้างอิงสาเหตุจาก D4",
  D6: "เปรียบเทียบข้อมูลก่อนและหลังด้วยตัวชี้วัดเดียวกัน",
  D7: "อัปเดตเอกสารและอบรมพนักงานที่เกี่ยวข้อง",
  D8: "สรุปบทเรียนและปิดรายงานเมื่อลูกค้ายอมรับผล",
};

export const overallStatusFlow = ["draft", "in_progress", "pending_approval", "closed"] as const;
