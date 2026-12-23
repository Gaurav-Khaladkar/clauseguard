"use client";

import { useState, useRef } from "react";
import {
  FileText,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SAMPLE_CONTRACTS } from "@/lib/samples";
import type { AuditResult } from "@/lib/types";

interface UploadPanelProps {
  onResult: (result: AuditResult) => void;
}

export function UploadPanel({ onResult }: UploadPanelProps) {
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [pastedText, setPastedText] = useState("");
  const [docName, setDocName] = useState("My_Agreement.txt");
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function runSample(sampleId: string, label: string) {
    setError(null);
    setLoading(`Auditing ${label}...`);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to audit sample.");
      onResult(data as AuditResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  async function runFile(file: File) {
    setError(null);
    setLoading(`Reading ${file.name} in memory...`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/audit", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to audit file.");
      onResult(data as AuditResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to process upload.");
    } finally {
      setLoading(null);
    }
  }

  async function runPaste() {
    setError(null);
    if (pastedText.trim().length < 40) {
      setError("Paste at least one full clause (40+ characters) to run an audit.");
      return;
    }
    setLoading("Analyzing clauses against India Risk Playbook...");
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pastedText, documentName: docName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to audit text.");
      onResult(data as AuditResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Main Upload / Paste Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex border-b border-slate-200 bg-slate-50/80 p-1.5">
          <button
            type="button"
            onClick={() => {
              setTab("upload");
              setError(null);
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
              tab === "upload"
                ? "bg-white text-blue-700 shadow-xs ring-1 ring-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload PDF / Photo
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("paste");
              setError(null);
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
              tab === "paste"
                ? "bg-white text-blue-700 shadow-xs ring-1 ring-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText className="h-4 w-4" />
            Paste Agreement Text
          </button>
        </div>

        <div className="p-6">
          {tab === "upload" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) void runFile(dropped);
              }}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
                dragActive
                  ? "border-blue-500 bg-blue-50/60"
                  : "border-slate-300 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/30"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) void runFile(picked);
                  e.target.value = "";
                }}
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Drop a PG lease, offer letter, or freelance contract here
              </p>
              <p className="mt-1 text-xs text-slate-500">
                PDF, JPG, PNG, or WebP · Max 10 MB · Clear, flat lighting works best
              </p>
              <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Zero-retention: analyzed in memory, never saved
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Document Label
                </label>
                <input
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g., Flat_Rental_Agreement.txt"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Contract / Clause Text
                </label>
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  rows={6}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Paste clauses from a PG rental agreement, internship offer letter, or freelance contract..."
                />
              </div>
              <button
                type="button"
                disabled={Boolean(loading)}
                onClick={() => void runPaste()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                Audit Pasted Text
              </button>
            </div>
          )}

          {loading && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">
              <Loader2 className="h-4 w-4 animate-spin" />
              {loading}
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      {/* 1-Click Sample Contracts */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Try Instantly — Pre-Loaded Indian Sample Agreements
          </h3>
          <span className="text-[11px] font-medium text-emerald-700">
            No API key required
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SAMPLE_CONTRACTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={Boolean(loading)}
              onClick={() => void runSample(sample.id, sample.shortLabel)}
              className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-blue-400 hover:bg-blue-50/30 disabled:opacity-60"
            >
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                  <ShieldAlert className="h-4 w-4 text-red-500" />
                  {sample.shortLabel}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700">
                  1-Click Demo
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
