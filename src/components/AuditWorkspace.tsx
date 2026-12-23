"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  MessageSquare,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Info,
} from "lucide-react";
import type { AuditResult, ClauseFinding, RiskLevel } from "@/lib/types";
import { ScoreGauge } from "./ScoreGauge";

interface AuditWorkspaceProps {
  result: AuditResult;
  onReset: () => void;
}

const RISK_STYLES: Record<
  RiskLevel,
  { badge: string; border: string; highlight: string; labelEn: string; labelHi: string; bar: string }
> = {
  high: {
    badge: "bg-red-50 text-red-700 border-red-200",
    border: "border-red-200",
    highlight: "bg-red-50 border-l-4 border-l-red-500 hover:bg-red-100/70",
    labelEn: "HIGH RISK",
    labelHi: "उच्च जोखिम",
    bar: "bg-red-500",
  },
  caution: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    border: "border-amber-200",
    highlight: "bg-amber-50 border-l-4 border-l-amber-500 hover:bg-amber-100/70",
    labelEn: "CAUTION",
    labelHi: "सावधानी",
    bar: "bg-amber-500",
  },
  safe: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-emerald-200",
    highlight: "bg-emerald-50 border-l-4 border-l-emerald-500 hover:bg-emerald-100/70",
    labelEn: "SAFE",
    labelHi: "सुरक्षित",
    bar: "bg-emerald-500",
  },
};

export function AuditWorkspace({ result, onReset }: AuditWorkspaceProps) {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [activeId, setActiveId] = useState<string | null>(
    result.findings[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const paragraphs = result.sourceText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  function findMatchingFinding(paragraph: string): ClauseFinding | undefined {
    const pNorm = paragraph.toLowerCase().replace(/\s+/g, " ");
    return result.findings.find((f) => {
      const qNorm = f.quote.toLowerCase().replace(/\s+/g, " ").replace(/\.\.\.$/, "");
      return (
        qNorm.length >= 16 &&
        (pNorm.includes(qNorm.slice(0, 40)) || qNorm.includes(pNorm.slice(0, 40)))
      );
    });
  }

  async function copyText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  }

  function jumpToCard(id: string) {
    setActiveId(id);
    document.getElementById(`card-${id}`)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  return (
    <div className="space-y-4">
      {/* Top Action & Metrics Bar */}
      <div className="print-card flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onReset}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            New Audit
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                {result.documentName}
              </h1>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {result.documentTypeLabel}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  result.auditMode === "gemini"
                    ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200"
                    : "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                }`}
              >
                {result.auditMode === "gemini"
                  ? `AI · ${result.modelUsed}`
                  : "India Risk Playbook"}
              </span>
            </div>
            <p
              className={`mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 ${
                lang === "hi" ? "font-hi text-[13px]" : ""
              }`}
            >
              {lang === "en" ? result.summaryEn : result.summaryHi}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <ScoreGauge score={result.fairnessScore} label={result.scoreLabel} />
          <div className="no-print flex items-center gap-2">
            {/* Language Toggle */}
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  lang === "en"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`font-hi rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  lang === "hi"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                हिंदी
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-red-700">High Risk</div>
          <div className="text-lg font-bold text-red-800">{result.stats.high}</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-amber-800">Caution</div>
          <div className="text-lg font-bold text-amber-900">{result.stats.caution}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-emerald-700">Safe</div>
          <div className="text-lg font-bold text-emerald-800">{result.stats.safe}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-slate-500">Quote Match</div>
          <div className="text-lg font-bold text-slate-900">
            {result.stats.quoteMatchRate}%
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:col-span-1">
          <div className="text-[11px] font-semibold text-slate-500">Audit Time</div>
          <div className="text-lg font-bold text-slate-900">
            {(result.stats.latencyMs / 1000).toFixed(2)}s
          </div>
        </div>
      </div>

      {result.readabilityWarning && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{result.readabilityWarning}</span>
        </div>
      )}

      {/* Split Screen Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Pane: Document Preview */}
        <section className="print-full lg:col-span-5">
          <div className="sticky top-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Document Preview (Synced Highlights)
              </span>
              <span className="text-[11px] text-slate-400">
                Click clause →
              </span>
            </div>
            <div className="max-h-[640px] space-y-2.5 overflow-y-auto p-4 text-xs leading-relaxed text-slate-800 print-full">
              {paragraphs.map((para, idx) => {
                const match = findMatchingFinding(para);
                if (match) {
                  const st = RISK_STYLES[match.riskLevel];
                  const isActive = activeId === match.id;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => jumpToCard(match.id)}
                      className={`block w-full rounded-lg px-3 py-2.5 text-left whitespace-pre-line transition ${st.highlight} ${
                        isActive ? "ring-2 ring-blue-500 ring-offset-1" : ""
                      }`}
                    >
                      <span className="mb-1 inline-block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        {match.clauseNumber} · {match.category}
                      </span>
                      <span className="block">{para}</span>
                    </button>
                  );
                }
                return (
                  <p key={idx} className="whitespace-pre-line rounded-lg px-3 py-1.5 text-slate-600">
                    {para}
                  </p>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Pane: Audit Cards + WhatsApp Counter-Offer */}
        <section className="space-y-3.5 lg:col-span-7">
          {result.findings.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <ShieldCheck className="mx-auto h-8 w-8 text-emerald-600" />
              <h3 className="mt-2 text-sm font-bold text-emerald-900">
                No major red flags detected
              </h3>
              <p className="mt-1 text-xs text-emerald-800">
                Still double-check financial amounts, renewal notice dates, and handover terms.
              </p>
            </div>
          ) : (
            result.findings.map((finding) => {
              const st = RISK_STYLES[finding.riskLevel];
              const isActive = activeId === finding.id;
              return (
                <article
                  key={finding.id}
                  id={`card-${finding.id}`}
                  onClick={() => setActiveId(finding.id)}
                  className={`print-card relative overflow-hidden rounded-2xl border bg-white p-4 shadow-xs transition ${
                    isActive
                      ? "border-blue-400 ring-2 ring-blue-100"
                      : st.border
                  }`}
                >
                  <div className={`absolute inset-y-0 left-0 w-1.5 ${st.bar}`} />
                  <div className="pl-2.5">
                    {/* Top Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${st.badge} ${
                            lang === "hi" ? "font-hi text-[11px]" : ""
                          }`}
                        >
                          {finding.riskLevel === "high" ? (
                            <ShieldAlert className="h-3 w-3" />
                          ) : finding.riskLevel === "caution" ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {lang === "en" ? st.labelEn : st.labelHi} · {finding.category}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {finding.clauseNumber}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          finding.verified
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {finding.verified
                          ? finding.matchType === "exact"
                            ? "Quote Verified"
                            : "Quote Matched"
                          : "Review Quote"}
                      </span>
                    </div>

                    <h3
                      className={`mt-2 text-sm font-bold text-slate-900 ${
                        lang === "hi" ? "font-hi text-[15px]" : ""
                      }`}
                    >
                      {lang === "en" ? finding.titleEn : finding.titleHi}
                    </h3>

                    {/* Verbatim Quote */}
                    <blockquote className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] italic text-slate-700 ring-1 ring-slate-200/80">
                      “{finding.quote}”
                    </blockquote>

                    {/* Plain Explanation */}
                    <p
                      className={`mt-2.5 text-xs leading-relaxed text-slate-700 ${
                        lang === "hi" ? "font-hi text-[13px]" : ""
                      }`}
                    >
                      <span className="font-semibold text-slate-900">
                        {lang === "en" ? "Why it matters: " : "यह क्यों ज़रूरी है: "}
                      </span>
                      {lang === "en" ? finding.explainEn : finding.explainHi}
                    </p>

                    {/* Fair Rewrite */}
                    <div
                      className={`mt-2.5 rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950 ring-1 ring-emerald-200/80 ${
                        lang === "hi" ? "font-hi text-[13px]" : ""
                      }`}
                    >
                      <span className="font-semibold text-emerald-800">
                        {lang === "en" ? "Fair Rewrite: " : "संतुलित विकल्प: "}
                      </span>
                      {lang === "en" ? finding.fairRewriteEn : finding.fairRewriteHi}
                    </div>

                    {/* Per-clause copy button */}
                    {finding.negotiationMessage && (
                      <div className="no-print mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void copyText(finding.negotiationMessage, finding.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700"
                        >
                          {copiedId === finding.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied Counter-Offer
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy Negotiation Line
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}

          {/* Full WhatsApp / Email Draft */}
          <div className="print-card rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                <MessageSquare className="h-4 w-4" />
                Ready-to-Send WhatsApp / Email Draft
              </span>
              <button
                type="button"
                onClick={() => void copyText(result.whatsappDraftFull, "full-draft")}
                className="no-print inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                {copiedId === "full-draft" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied Full Message
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Full Message
                  </>
                )}
              </button>
            </div>
            <pre className="mt-2.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
              {result.whatsappDraftFull}
            </pre>
          </div>
        </section>
      </div>

      {/* Responsible AI Disclaimer */}
      <footer className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-center text-[11px] font-medium text-amber-900">
        {result.disclaimer}
      </footer>
    </div>
  );
}
