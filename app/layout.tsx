import type { Metadata } from "next";
import Link from "next/link";
import { storageMode } from "@/lib/repository";
import "./globals.css";

export const metadata: Metadata = {
  title: "8D Report | ระบบติดตามปัญหาคุณภาพ",
  description:
    "ระบบจัดการรายงาน 8D (Eight Disciplines) สำหรับติดตามและแก้ไขปัญหาคุณภาพในงานผลิตและซัพพลายเชน",
};

const storageBadge =
  storageMode === "tidb"
    ? {
        label: "TiDB Cloud connected",
        style: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        dot: "bg-emerald-500",
        footer: "TiDB Cloud storage — ข้อมูลถูกบันทึกในฐานข้อมูลกลาง",
      }
    : storageMode === "supabase"
      ? {
          label: "Supabase connected",
          style: "bg-emerald-50 text-emerald-700 ring-emerald-200",
          dot: "bg-emerald-500",
          footer: "Supabase storage",
        }
      : {
          label: "Mock data (local)",
          style: "bg-slate-100 text-slate-600 ring-slate-200",
          dot: "bg-slate-400",
          footer: "Demo mode: ข้อมูลถูกเก็บในเบราว์เซอร์ (localStorage)",
        };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-slate-50">
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-sm">
                  8D
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-bold text-slate-900">8D Report System</span>
                  <span className="block text-[11px] text-slate-500">
                    Quality &amp; Supply Chain Problem Solving
                  </span>
                </span>
              </Link>
              <nav className="hidden items-center gap-1 md:flex">
                <Link
                  href="/"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Dashboard
                </Link>
                <Link
                  href="/reports/new"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  สร้างรายงาน
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset sm:inline-flex ${storageBadge.style}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${storageBadge.dot}`} />
                {storageBadge.label}
              </span>
              <Link
                href="/reports/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <span className="text-base leading-none">+</span> สร้างรายงาน 8D
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        <footer className="no-print border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-slate-500 sm:px-6">
            8D Report System — Eight Disciplines Problem Solving · {storageBadge.footer}
          </div>
        </footer>
      </body>
    </html>
  );
}
