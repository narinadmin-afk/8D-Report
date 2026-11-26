"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { reportsRepository } from "@/lib/repository";
import type { Report } from "@/lib/types";
import { daysUntil, getProgress, isOverdue } from "@/lib/utils";
import { Card } from "../ui/Card";
import { PlusIcon } from "../ui/icons";
import { emptyFilters, FilterBar, type DashboardFilters } from "./FilterBar";
import { ReportsTable } from "./ReportsTable";
import { SummaryCards, type CardKey, type ReportCounts } from "./SummaryCards";

export function DashboardClient() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>(emptyFilters);

  useEffect(() => {
    let active = true;
    reportsRepository
      .list()
      .then((data) => {
        if (!active) return;
        setReports(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts: ReportCounts = useMemo(() => {
    const base: ReportCounts = {
      draft: 0,
      in_progress: 0,
      pending_approval: 0,
      closed: 0,
      overdue: 0,
    };
    for (const report of reports) {
      base[report.header.status] += 1;
      if (isOverdue(report)) base.overdue += 1;
    }
    return base;
  }, [reports]);

  const departments = useMemo(
    () =>
      Array.from(new Set(reports.map((r) => r.header.department).filter(Boolean))).sort(),
    [reports],
  );
  const customers = useMemo(
    () => Array.from(new Set(reports.map((r) => r.header.customer).filter(Boolean))).sort(),
    [reports],
  );

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase();
    return reports.filter((report) => {
      if (filters.status !== "all" && report.header.status !== filters.status) return false;
      if (filters.department !== "all" && report.header.department !== filters.department)
        return false;
      if (filters.customer !== "all" && report.header.customer !== filters.customer) return false;

      if (filters.due !== "all") {
        if (report.header.status === "closed") return false;
        const remaining = daysUntil(report.header.dueDate);
        if (remaining === null) return false;
        if (filters.due === "overdue" && !isOverdue(report)) return false;
        if (filters.due === "7d" && (remaining < 0 || remaining > 7)) return false;
        if (filters.due === "30d" && (remaining < 0 || remaining > 30)) return false;
      }

      if (term) {
        const haystack = [
          report.header.reportNo,
          report.header.title,
          report.header.customer,
          report.header.partName,
          report.header.partNo,
          report.header.lotNo,
          report.header.owner,
          report.header.lineProcess,
          report.header.department,
          report.d0.symptom,
          report.d2.problemStatement,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [reports, filters]);

  const activeCard: CardKey =
    filters.due === "overdue" ? "overdue" : (filters.status as CardKey);

  const handleCardSelect = (key: CardKey) => {
    if (key === "all") {
      setFilters((prev) => ({ ...prev, status: "all", due: "all" }));
      return;
    }
    if (key === "overdue") {
      setFilters((prev) => ({ ...prev, status: "all", due: "overdue" }));
      return;
    }
    setFilters((prev) => ({ ...prev, status: key, due: "all" }));
  };

  const avgProgress = useMemo(() => {
    const open = reports.filter((r) => r.header.status !== "closed");
    if (open.length === 0) return 0;
    return Math.round(open.reduce((sum, r) => sum + getProgress(r), 0) / open.length);
  }, [reports]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
            Quality Management
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            8D Reports Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            ติดตามสถานะการแก้ไขปัญหาคุณภาพ ตั้งแต่ D0 ถึง D8 ในที่เดียว
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              ความคืบหน้าเฉลี่ย (รายการที่เปิดอยู่)
            </p>
            <p className="text-sm font-bold text-slate-800">{avgProgress}%</p>
          </div>
          <Link
            href="/reports/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <PlusIcon className="h-4 w-4" /> สร้างรายงาน 8D ใหม่
          </Link>
        </div>
      </div>

      <SummaryCards counts={counts} active={activeCard} onSelect={handleCardSelect} />

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          โหลดข้อมูลไม่สำเร็จ: {error}
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(emptyFilters)}
          departments={departments}
          customers={customers}
          total={reports.length}
          shown={filtered.length}
        />
        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : (
          <ReportsTable reports={filtered} />
        )}
      </Card>

      <p className="text-center text-[11px] text-slate-400">
        {reportsRepository.mode === "local"
          ? "โหมดสาธิต: ข้อมูลถูกบันทึกใน localStorage ของเบราว์เซอร์นี้ — เชื่อม TiDB หรือ Supabase ได้ผ่าน .env.local"
          : reportsRepository.mode === "tidb"
            ? "เชื่อมต่อ TiDB Cloud แล้ว — ข้อมูลถูกบันทึกในฐานข้อมูลกลาง"
            : "เชื่อมต่อ Supabase แล้ว — ข้อมูลถูกบันทึกในฐานข้อมูลกลาง"}
      </p>
    </div>
  );
}
