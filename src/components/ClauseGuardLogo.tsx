import { ShieldCheck } from "lucide-react";

export function ClauseGuardLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
        <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div className="leading-none">
        <span
          className={`block text-lg font-bold tracking-tight ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          ClauseGuard
        </span>
        <span
          className={`block text-[10px] font-semibold uppercase tracking-wider ${
            dark ? "text-blue-300" : "text-blue-600"
          }`}
        >
          India Fair-Deal Auditor
        </span>
      </div>
    </div>
  );
}
