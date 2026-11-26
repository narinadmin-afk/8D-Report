import { addDaysISO, newId } from "./utils";
import type { Report } from "./types";

export function createEmptyReport(reportNo: string): Report {
  const now = new Date().toISOString();
  return {
    id: "",
    header: {
      reportNo,
      title: "",
      customer: "",
      partName: "",
      partNo: "",
      lotNo: "",
      lineProcess: "",
      defectQty: 0,
      inspectedQty: 0,
      owner: "",
      dueDate: addDaysISO(14),
      severity: "medium",
      department: "Quality",
      status: "draft",
    },
    d0: { symptom: "", severity: "medium", urgency: "", initialAction: "" },
    d1: {
      team: [
        {
          id: "member-leader",
          name: "",
          role: "Team Leader",
          department: "Quality",
          responsibility: "นำทีมวิเคราะห์และติดตามแผนงาน",
        },
      ],
    },
    d2: {
      what: "",
      where: "",
      when: "",
      whyNot: "",
      who: "",
      how: "",
      howMuch: "",
      problemStatement: "",
    },
    d3: { actions: [] },
    d4: {
      occurrence: { problem: "", whys: ["", "", "", "", ""], rootCause: "" },
      escape: { problem: "", whys: ["", "", "", "", ""], rootCause: "" },
      evidence: "",
    },
    d5: { actions: [] },
    d6: {
      implementationDate: "",
      beforeResult: "",
      afterResult: "",
      validationStatus: "pending",
      validationNotes: "",
    },
    d7: { documents: [], otherActions: "" },
    d8: {
      summary: "",
      lessonsLearned: "",
      approval: { approverName: "", decision: "pending", comment: "", closureDate: "" },
    },
    attachments: [],
    createdAt: now,
    updatedAt: now,
  };
}

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[]
    ? U[]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

export function mergeReport(base: Report, override: DeepPartial<Report>): Report {
  const merge = (target: unknown, patch: unknown): unknown => {
    if (Array.isArray(patch)) return patch;
    if (patch && typeof patch === "object") {
      const result: Record<string, unknown> = { ...(target as Record<string, unknown>) };
      for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
        result[key] = merge(result[key], value);
      }
      return result;
    }
    return patch === undefined ? target : patch;
  };
  return merge(base, override) as Report;
}

export function makeMockReport(
  reportNo: string,
  override: DeepPartial<Report>,
  createdDaysAgo = 10,
): Report {
  const report = mergeReport(createEmptyReport(reportNo), override);
  const created = new Date();
  created.setDate(created.getDate() - createdDaysAgo);
  created.setHours(9, 30, 0, 0);
  report.id = report.id || newId();
  report.createdAt = created.toISOString();
  report.updatedAt = new Date(created.getTime() + 86_400_000).toISOString();
  return report;
}
