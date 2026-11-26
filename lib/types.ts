export type ReportStatus = "draft" | "in_progress" | "pending_approval" | "closed";

export type Severity = "low" | "medium" | "high" | "critical";

export type StepKey = "D0" | "D1" | "D2" | "D3" | "D4" | "D5" | "D6" | "D7" | "D8";

export type TeamRole =
  | "Champion"
  | "Team Leader"
  | "Quality"
  | "Production"
  | "Engineering"
  | "Supplier"
  | "Other";

export type ApprovalDecision = "pending" | "approved" | "rejected";

export type ValidationStatus = "pending" | "validated" | "not_effective";

export type CorrectiveStatus = "planned" | "in_progress" | "done";

export interface Attachment {
  id: string;
  step: StepKey | "HEADER";
  name: string;
  size: number;
  type: string;
  /** Local mock mode keeps a data URL; Supabase mode stores a public/signed URL. */
  url: string;
  uploadedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  department: string;
  responsibility: string;
}

export interface ContainmentAction {
  id: string;
  location: string;
  method: string;
  responsible: string;
  startDate: string;
  verification: string;
  verified: boolean;
}

export interface CorrectiveAction {
  id: string;
  rootCauseRef: string;
  action: string;
  owner: string;
  dueDate: string;
  testPlan: string;
  status: CorrectiveStatus;
}

export interface PreventiveDocument {
  id: string;
  docType: string;
  docNo: string;
  revision: string;
  owner: string;
  updated: boolean;
  note: string;
}

export interface FiveWhyChain {
  problem: string;
  whys: string[];
  rootCause: string;
}

export interface D0Data {
  symptom: string;
  severity: Severity;
  urgency: string;
  initialAction: string;
}

export interface D1Data {
  team: TeamMember[];
}

export interface D2Data {
  what: string;
  where: string;
  when: string;
  whyNot: string;
  who: string;
  how: string;
  howMuch: string;
  problemStatement: string;
}

export interface D3Data {
  actions: ContainmentAction[];
}

export interface D4Data {
  occurrence: FiveWhyChain;
  escape: FiveWhyChain;
  evidence: string;
}

export interface D5Data {
  actions: CorrectiveAction[];
}

export interface D6Data {
  implementationDate: string;
  beforeResult: string;
  afterResult: string;
  validationStatus: ValidationStatus;
  validationNotes: string;
}

export interface D7Data {
  documents: PreventiveDocument[];
  otherActions: string;
}

export interface D8Data {
  summary: string;
  lessonsLearned: string;
  approval: Approval;
}

export interface Approval {
  approverName: string;
  decision: ApprovalDecision;
  comment: string;
  closureDate: string;
  approvedAt?: string;
}

export interface ReportHeader {
  reportNo: string;
  title: string;
  customer: string;
  partName: string;
  partNo: string;
  lotNo: string;
  lineProcess: string;
  defectQty: number;
  inspectedQty: number;
  owner: string;
  dueDate: string;
  severity: Severity;
  department: string;
  status: ReportStatus;
}

export interface Report {
  id: string;
  header: ReportHeader;
  d0: D0Data;
  d1: D1Data;
  d2: D2Data;
  d3: D3Data;
  d4: D4Data;
  d5: D5Data;
  d6: D6Data;
  d7: D7Data;
  d8: D8Data;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  closedAt?: string;
}

export interface StepMeta {
  key: StepKey;
  label: string;
  title: string;
  description: string;
  requiredFields: string[];
}
