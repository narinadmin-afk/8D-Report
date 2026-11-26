import { STEPS } from "@/lib/constants";
import type { Report, StepKey } from "@/lib/types";
import { getStepStatus } from "@/lib/utils";
import { CheckIcon } from "../ui/icons";

export function StepTabs({
  report,
  active,
  onChange,
}: {
  report: Report;
  active: StepKey;
  onChange: (step: StepKey) => void;
}) {
  return (
    <div className="thin-scroll overflow-x-auto border-b border-slate-200 bg-white">
      <div className="flex min-w-max gap-1 px-2 py-2">
        {STEPS.map((step) => {
          const status = getStepStatus(report, step.key);
          const isActive = active === step.key;
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onChange(step.key)}
              aria-current={isActive ? "step" : undefined}
              className={`group flex min-w-[104px] flex-col gap-1 rounded-lg px-3 py-2 text-left transition ${
                isActive
                  ? "bg-brand-50 ring-1 ring-inset ring-brand-200"
                  : "hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    status.complete
                      ? "bg-emerald-500 text-white"
                      : isActive
                        ? "bg-brand-600 text-white"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {status.complete ? <CheckIcon className="h-3 w-3" /> : step.key}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? "text-brand-700" : "text-slate-500"
                  }`}
                >
                  {step.key}
                </span>
                {!status.complete ? (
                  <span className="ml-auto text-[10px] font-semibold text-amber-600">
                    {status.missing.length}
                  </span>
                ) : null}
              </span>
              <span
                className={`text-[11px] leading-tight ${
                  isActive ? "font-semibold text-slate-900" : "text-slate-600"
                }`}
              >
                {step.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
