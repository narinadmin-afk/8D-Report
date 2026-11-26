import { SearchIcon } from "../ui/icons";

export interface DashboardFilters {
  search: string;
  status: string;
  department: string;
  customer: string;
  due: string;
}

export const emptyFilters: DashboardFilters = {
  search: "",
  status: "all",
  department: "all",
  customer: "all",
  due: "all",
};

export function FilterBar({
  filters,
  onChange,
  onReset,
  departments,
  customers,
  total,
  shown,
}: {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  onReset: () => void;
  departments: string[];
  customers: string[];
  total: number;
  shown: number;
}) {
  const set = (patch: Partial<DashboardFilters>) => onChange({ ...filters, ...patch });
  const hasFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.department !== "all" ||
    filters.customer !== "all" ||
    filters.due !== "all";

  const selectClass =
    "w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder="ค้นหาเลขที่รายงาน, หัวข้อ, ชิ้นงาน, ลูกค้า, ผู้รับผิดชอบ..."
            className="input-base pl-9"
            aria-label="ค้นหารายงาน 8D"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filters.status}
            onChange={(e) => set({ status: e.target.value })}
            className={`${selectClass} min-w-[140px]`}
            aria-label="กรองตามสถานะ"
          >
            <option value="all">ทุกสถานะ</option>
            <option value="draft">Draft</option>
            <option value="in_progress">In Progress</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={filters.department}
            onChange={(e) => set({ department: e.target.value })}
            className={`${selectClass} min-w-[140px]`}
            aria-label="กรองตามแผนก"
          >
            <option value="all">ทุกแผนก</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
          <select
            value={filters.customer}
            onChange={(e) => set({ customer: e.target.value })}
            className={`${selectClass} min-w-[150px]`}
            aria-label="กรองตามลูกค้า"
          >
            <option value="all">ทุกลูกค้า</option>
            {customers.map((customer) => (
              <option key={customer} value={customer}>
                {customer}
              </option>
            ))}
          </select>
          <select
            value={filters.due}
            onChange={(e) => set({ due: e.target.value })}
            className={`${selectClass} min-w-[150px]`}
            aria-label="กรองตามกำหนดส่ง"
          >
            <option value="all">กำหนดส่งทั้งหมด</option>
            <option value="overdue">เกินกำหนด</option>
            <option value="7d">ครบกำหนดใน 7 วัน</option>
            <option value="30d">ครบกำหนดใน 30 วัน</option>
          </select>
          {hasFilters ? (
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
            >
              ล้างตัวกรอง
            </button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-slate-500">
        แสดง {shown} จาก {total} รายการ
        {filters.due === "overdue" ? " · เฉพาะที่เลยกำหนดส่งและยังไม่ปิด" : ""}
      </p>
    </div>
  );
}
