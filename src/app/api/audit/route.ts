import { NextResponse } from "next/server";
import {
  buildWhatsappDraft,
  computeFairnessScore,
  detectDocumentType,
  DOC_TYPE_LABELS,
} from "@/lib/playbook";
import { analyzeWithGemini } from "@/lib/gemini";
import { findSampleById } from "@/lib/samples";
import type { AuditResult } from "@/lib/types";
import { extractClausesWithPlaybook, groundFindings } from "@/lib/verifier";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const DISCLAIMER =
  "Informational AI-assisted review only — not formal legal advice. Always verify terms or consult a qualified lawyer for high-value agreements.";

function buildSummary(
  docLabel: string,
  high: number,
  caution: number,
  safe: number,
  score: number
): { summaryEn: string; summaryHi: string } {
  if (high === 0 && caution === 0) {
    return {
      summaryEn: `This ${docLabel} looks balanced under our India risk playbook (Score ${score}/100). No common red flags were detected; still read all financial and exit dates carefully before signing.`,
      summaryHi: `हमारे भारत-केंद्रित प्लेबुक के अनुसार यह ${docLabel} संतुलित दिखता है (स्कोर ${score}/100)। कोई बड़ा जोखिम नहीं मिला; फिर भी साइन करने से पहले सभी तारीख़ें और रकम जाँच लें।`,
    };
  }
  return {
    summaryEn: `Found ${high} high-risk and ${caution} caution clause(s) alongside ${safe} balanced term(s) in this ${docLabel}. Negotiate the highlighted red clauses before signing.`,
    summaryHi: `इस ${docLabel} में ${high} उच्च-जोखिम और ${caution} सावधानी वाली शर्तें (${safe} सुरक्षित शर्तों के साथ) मिली हैं। साइन करने से पहले लाल रंग की शर्तों पर बातचीत करें।`,
  };
}

function finalizeResult(params: {
  documentName: string;
  sourceText: string;
  documentType: AuditResult["documentType"];
  rawClauses: Parameters<typeof groundFindings>[0];
  auditMode: AuditResult["auditMode"];
  modelUsed: string;
  summaryEn?: string;
  summaryHi?: string;
  readabilityWarning?: string;
  startedAt: number;
}): AuditResult {
  const findings = groundFindings(params.rawClauses, params.sourceText);
  const { score, label } = computeFairnessScore(findings);
  const high = findings.filter((f) => f.riskLevel === "high").length;
  const caution = findings.filter((f) => f.riskLevel === "caution").length;
  const safe = findings.filter((f) => f.riskLevel === "safe").length;
  const verifiedCount = findings.filter((f) => f.verified).length;
  const quoteMatchRate =
    findings.length > 0 ? Math.round((verifiedCount / findings.length) * 100) : 100;

  const docTypeLabel = DOC_TYPE_LABELS[params.documentType];
  const fallbackSummary = buildSummary(docTypeLabel, high, caution, safe, score);

  return {
    documentName: params.documentName,
    documentType: params.documentType,
    documentTypeLabel: docTypeLabel,
    auditMode: params.auditMode,
    modelUsed: params.modelUsed,
    fairnessScore: score,
    scoreLabel: label,
    summaryEn: params.summaryEn || fallbackSummary.summaryEn,
    summaryHi: params.summaryHi || fallbackSummary.summaryHi,
    readabilityWarning: params.readabilityWarning,
    sourceText: params.sourceText,
    findings,
    stats: {
      high,
      caution,
      safe,
      verifiedCount,
      quoteMatchRate,
      latencyMs: Date.now() - params.startedAt,
    },
    whatsappDraftFull: buildWhatsappDraft(params.documentName, findings),
    disclaimer: DISCLAIMER,
    analyzedAt: new Date().toISOString(),
  };
}

export async function POST(request: Request) {
  const startedAt = Date.now();

  try {
    const contentType = request.headers.get("content-type") || "";

    // Branch 1: JSON body (sample contract OR pasted contract text)
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        sampleId?: string;
        text?: string;
        documentName?: string;
      };

      if (body.sampleId) {
        const sample = findSampleById(body.sampleId);
        if (!sample) {
          return NextResponse.json({ error: "Sample contract not found." }, { status: 404 });
        }
        const rawClauses = extractClausesWithPlaybook(sample.text, sample.documentType);
        const result = finalizeResult({
          documentName: sample.name,
          sourceText: sample.text,
          documentType: sample.documentType,
          rawClauses,
          auditMode: "playbook",
          modelUsed: "india-risk-playbook-v1",
          startedAt,
        });
        return NextResponse.json(result);
      }

      const text = (body.text || "").trim();
      if (text.length < 40) {
        return NextResponse.json(
          { error: "Please paste at least a short clause or agreement (40+ characters)." },
          { status: 400 }
        );
      }
      const docName = (body.documentName || "Pasted_Contract.txt").trim();

      // Use Gemini if key is configured; otherwise fall back cleanly to Playbook Engine
      if (process.env.GEMINI_API_KEY?.trim()) {
        try {
          const { data, modelUsed } = await analyzeWithGemini({ text });
          const result = finalizeResult({
            documentName: docName,
            sourceText: data.sourceText || text,
            documentType: data.documentType || detectDocumentType(text),
            rawClauses: data.clauses,
            auditMode: "gemini",
            modelUsed,
            summaryEn: data.summaryEn,
            summaryHi: data.summaryHi,
            readabilityWarning: data.readabilityWarning,
            startedAt,
          });
          return NextResponse.json(result);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Unknown Gemini error";
          console.warn("Gemini text audit failed, falling back to Playbook:", msg);
        }
      }

      const docType = detectDocumentType(text);
      const rawClauses = extractClausesWithPlaybook(text, docType);
      const result = finalizeResult({
        documentName: docName,
        sourceText: text,
        documentType: docType,
        rawClauses,
        auditMode: "playbook",
        modelUsed: "india-risk-playbook-v1",
        readabilityWarning: process.env.GEMINI_API_KEY?.trim()
          ? "Live AI was temporarily unavailable — showing deterministic India Risk Playbook audit."
          : "Running in zero-key Playbook Mode. Set GEMINI_API_KEY in .env.local (or Vercel) for full multimodal AI auditing.",
        startedAt,
      });
      return NextResponse.json(result);
    }

    // Branch 2: multipart/form-data file upload (PDF / JPG / PNG / WebP)
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "File exceeds the 10 MB limit. Please compress or split the document." },
          { status: 413 }
        );
      }
      if (!ALLOWED_MIME.has(file.type)) {
        return NextResponse.json(
          { error: "Unsupported format. Upload a PDF, JPG, PNG, or WebP agreement." },
          { status: 415 }
        );
      }

      if (!process.env.GEMINI_API_KEY?.trim()) {
        return NextResponse.json(
          {
            error:
              "PDF/photo OCR requires GEMINI_API_KEY to be configured on the server. Add it in .env.local (or Vercel) — or use Paste Text / a pre-loaded Sample Contract right now.",
          },
          { status: 503 }
        );
      }

      // Stateless in-memory processing — bytes are never persisted to disk or database.
      const buffer = new Uint8Array(await file.arrayBuffer());
      const { data, modelUsed } = await analyzeWithGemini({
        fileBytes: buffer,
        mimeType: file.type,
      });

      const docType = data.documentType || detectDocumentType(data.sourceText || "");
      const result = finalizeResult({
        documentName: file.name,
        sourceText: data.sourceText || "",
        documentType: docType,
        rawClauses: data.clauses,
        auditMode: "gemini",
        modelUsed,
        summaryEn: data.summaryEn,
        summaryHi: data.summaryHi,
        readabilityWarning: data.readabilityWarning,
        startedAt,
      });
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Unsupported request format." }, { status: 400 });
  } catch (err) {
    console.error("ClauseGuard audit error:", err);
    return NextResponse.json(
      { error: "Audit failed while processing the document. Please retry or try a clearer file." },
      { status: 500 }
    );
  }
}
