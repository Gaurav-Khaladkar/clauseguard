"use client";

import { useState } from "react";
import { CheckCircle2, Languages, Lock, ShieldAlert } from "lucide-react";
import { ClauseGuardLogo } from "@/components/ClauseGuardLogo";
import { UploadPanel } from "@/components/UploadPanel";
import { AuditWorkspace } from "@/components/AuditWorkspace";
import type { AuditResult } from "@/lib/types";

export default function HomePage() {
  const [result, setResult] = useState<AuditResult | null>(null);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ClauseGuardLogo />
          <div className="hidden items-center gap-3 text-xs font-medium text-slate-600 sm:flex">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 ring-1 ring-emerald-200">
              <Lock className="h-3.5 w-3.5" />
              Zero-Retention
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700 ring-1 ring-blue-200">
              <Languages className="h-3.5 w-3.5" />
              EN · हिंदी
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {result ? (
          <AuditWorkspace result={result} onReset={() => setResult(null)} />
        ) : (
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Hero */}
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                Build Setu 2026 · Track: AI & Applied ML
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Spot Hidden Contract Risks{" "}
                <span className="text-blue-600">Before You Sign.</span>
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Upload an Indian PG lease, internship offer letter, or freelance contract.
                Get color-coded risk highlights, verbatim quote verification, plain{" "}
                <strong className="text-slate-800">English & हिंदी</strong> explanations,
                and a polite counter-offer draft in seconds.
              </p>
            </div>

            <UploadPanel onResult={setResult} />

            {/* Trust Pillars */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  India-Specific Playbook
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Flags deposit forfeiture, 11-month lock-ins, ₹50k training bonds,
                  personal IP grabs, 60-day notices, and zero kill-fees.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  Verbatim Quote Proof
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Every flagged risk is programmatically checked against the source
                  document so you never act on invented obligations.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <Lock className="h-5 w-5 text-blue-600" />
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  Zero-Retention Privacy
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  No accounts, no database, and no stored PDFs. Contracts are processed
                  statelessly in memory and discarded after your audit.
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              Disclaimer: Informational AI-assisted review only — not formal legal advice.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
