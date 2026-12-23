import type { DocType, RawClauseInput } from "./types";

interface GeminiStructuredOutput {
  documentType: DocType;
  sourceText: string;
  summaryEn: string;
  summaryHi: string;
  readabilityWarning?: string;
  clauses: RawClauseInput[];
}

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    documentType: {
      type: "STRING",
      enum: ["pg_lease", "internship_offer", "freelance_contract", "general_contract"],
    },
    sourceText: { type: "STRING" },
    summaryEn: { type: "STRING" },
    summaryHi: { type: "STRING" },
    readabilityWarning: { type: "STRING" },
    clauses: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          clauseNumber: { type: "STRING" },
          category: { type: "STRING" },
          titleEn: { type: "STRING" },
          titleHi: { type: "STRING" },
          riskLevel: { type: "STRING", enum: ["high", "caution", "safe"] },
          quote: { type: "STRING" },
          explainEn: { type: "STRING" },
          explainHi: { type: "STRING" },
          fairRewriteEn: { type: "STRING" },
          fairRewriteHi: { type: "STRING" },
          negotiationMessage: { type: "STRING" },
          ruleId: { type: "STRING" },
        },
        required: [
          "clauseNumber",
          "category",
          "titleEn",
          "titleHi",
          "riskLevel",
          "quote",
          "explainEn",
          "explainHi",
          "fairRewriteEn",
          "fairRewriteHi",
          "negotiationMessage",
        ],
      },
    },
  },
  required: ["documentType", "sourceText", "summaryEn", "summaryHi", "clauses"],
};

const SYSTEM_PROMPT = `You are ClauseGuard, an India-focused contract fairness auditor helping students, renters, interns, and freelancers understand agreements BEFORE signing.

Rules:
1. Extract the readable document text into "sourceText" accurately. If the image/PDF is blurry, incomplete, or NOT a contract/agreement, set "readabilityWarning" clearly and return fewer/no guesses.
2. Identify high-risk, caution, and fair/safe clauses tailored to India:
   - PG/Rental Leases: deposit forfeiture (>3 months or exit trap), lock-in >6 months, entry without notice, vague painting/wear-and-tear deductions, unilateral eviction. (ruleId options: pg_deposit_forfeit, pg_lock_in, pg_no_notice_entry, pg_vague_deduction, pg_unilateral_eviction, pg_standard_rent)
   - Internship/Job Offers: training bond/exit penalty, broad IP claim over personal/side/hackathon projects, 60-90 day notice or withheld stipend/certificate, post-exit non-compete. (ruleId options: intern_bond_penalty, intern_ip_grab, intern_long_notice, intern_non_compete, intern_standard_hours)
   - Freelance Contracts: Net-60+ payments, unlimited revisions, cancellation with zero kill-fee. (ruleId options: free_net60, free_unlimited_revisions, free_zero_kill_fee)
3. CRITICAL ANTI-HALLUCINATION RULE: Every "quote" MUST be copied VERBATIM from "sourceText" (no paraphrasing).
4. Provide crisp, jargon-free English ("explainEn", "fairRewriteEn") AND natural Devanagari Hindi ("explainHi", "fairRewriteHi", "titleHi", "summaryHi").
5. Provide a polite, ready-to-send counter-offer sentence in "negotiationMessage" (empty string for safe clauses).
6. Output strictly valid JSON matching the schema. You are informational only — not formal legal advice.`;

export async function analyzeWithGemini(params: {
  text?: string;
  fileBytes?: Uint8Array;
  mimeType?: string;
}): Promise<{ data: GeminiStructuredOutput; modelUsed: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const parts: Array<Record<string, unknown>> = [{ text: SYSTEM_PROMPT }];
  if (params.fileBytes && params.mimeType) {
    const base64 = Buffer.from(params.fileBytes).toString("base64");
    parts.push({
      inline_data: {
        mime_type: params.mimeType,
        data: base64,
      },
    });
    parts.push({ text: "Audit this uploaded agreement and return the structured JSON report." });
  } else if (params.text) {
    parts.push({
      text: `Audit the following agreement text and return the structured JSON report:\n\n${params.text.slice(0, 35000)}`,
    });
  } else {
    throw new Error("NO_INPUT_PROVIDED");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`GEMINI_HTTP_${response.status}: ${errText.slice(0, 300)}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const jsonText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!jsonText) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }

  const parsed = JSON.parse(jsonText) as GeminiStructuredOutput;
  return { data: parsed, modelUsed: model };
}
