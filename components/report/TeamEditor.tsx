"use client";

import { DEPARTMENTS, TEAM_ROLES } from "@/lib/constants";
import type { TeamMember, TeamRole } from "@/lib/types";
import { uid } from "@/lib/utils";
import { PlusIcon, TrashIcon, UserIcon } from "../ui/icons";

export function TeamEditor({
  team,
  onChange,
}: {
  team: TeamMember[];
  onChange: (team: TeamMember[]) => void;
}) {
  const addMember = () => {
    onChange([
      ...team,
      {
        id: uid("member"),
        name: "",
        role: "Quality",
        department: "Quality",
        responsibility: "",
      },
    ]);
  };

  const patch = (id: string, patchValue: Partial<TeamMember>) => {
    onChange(team.map((member) => (member.id === id ? { ...member, ...patchValue } : member)));
  };

  const remove = (id: string) => onChange(team.filter((member) => member.id !== id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">
          สมาชิกทีม <span className="text-slate-400">({team.length} คน)</span>
        </h3>
        <button
          type="button"
          onClick={addMember}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          <PlusIcon className="h-3.5 w-3.5" /> เพิ่มสมาชิก
        </button>
      </div>

      <div className="space-y-2.5">
        {team.map((member, index) => (
          <div
            key={member.id}
            className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100">
                  <UserIcon className="h-3 w-3" />
                </span>
                สมาชิก #{index + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(member.id)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                title="ลบสมาชิก"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label-base">ชื่อ-นามสกุล *</label>
                <input
                  className="input-base"
                  value={member.name}
                  placeholder="เช่น สมชาย วัฒนกิจ"
                  onChange={(e) => patch(member.id, { name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-base">บทบาท</label>
                <select
                  className="input-base"
                  value={member.role}
                  onChange={(e) => patch(member.id, { role: e.target.value as TeamRole })}
                >
                  {TEAM_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-base">แผนก</label>
                <select
                  className="input-base"
                  value={member.department}
                  onChange={(e) => patch(member.id, { department: e.target.value })}
                >
                  {DEPARTMENTS.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-base">หน้าที่รับผิดชอบ</label>
                <input
                  className="input-base"
                  value={member.responsibility}
                  placeholder="เช่น วิเคราะห์สาเหตุเครื่องจักร"
                  onChange={(e) => patch(member.id, { responsibility: e.target.value })}
                />
              </div>
            </div>
          </div>
        ))}
        {team.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
            ยังไม่มีสมาชิกทีม — เพิ่มอย่างน้อย 2 คนเพื่อให้ D1 ครบถ้วน
          </p>
        ) : null}
      </div>
    </div>
  );
}
