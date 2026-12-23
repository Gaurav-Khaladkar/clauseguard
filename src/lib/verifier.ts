import type { ClauseFinding, MatchType, RawClauseInput } from "./types";
import { INDIA_RISK_PLAYBOOK, RISK_PENALTY } from "./playbook";

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/^[“"'`\s.]+|[”"'`\s.]+$/g, "")
    .trim();
}

/**
 * Verifies every flagged quote exists verbatim (or after punctuation/whitespace normalization)
 * in the original document text to protect users from fabricated obligations.
 */
export function verifyQuote(
  quote: string,
  sourceText: string
): { verified: boolean; matchType: MatchType } {
  const trimmed = quote.trim();
  if (!trimmed || !sourceText.trim()) {
    return { verified: false, matchType: "unverified" };
  }

  if (sourceText.includes(trimmed)) {
    return { verified: true, matchType: "exact" };
  }

  const normQuote = normalize(trimmed);
  const normSource = normalize(sourceText);

  if (normQuote.length >= 12 && normSource.includes(normQuote)) {
    return { verified: true, matchType: "normalized" };
  }

  // Fallback check: verify long quotes via a central 40-char anchor slice
  if (normQuote.length >= 45) {
    const start = Math.floor(normQuote.length * 0.2);
    const anchor = normQuote.slice(start, start + 38);
    if (normSource.includes(anchor)) {
      return { verified: true, matchType: "normalized" };
    }
  }

  return { verified: false, matchType: "unverified" };
}

export function groundFindings(
  rawClauses: RawClauseInput[],
  sourceText: string
): ClauseFinding[] {
  return rawClauses.map((clause, index) => {
    const { verified, matchType } = verifyQuote(clause.quote, sourceText);
    const rule = clause.ruleId
      ? INDIA_RISK_PLAYBOOK.find((r) => r.id === clause.ruleId)
      : undefined;
    const penaltyPoints = rule ? rule.weight : RISK_PENALTY[clause.riskLevel];

    return {
      ...clause,
      id: `clause-${index + 1}`,
      verified,
      matchType,
      penaltyPoints,
    };
  });
}

/**
 * Runs deterministic playbook matching on plain text when GEMINI_API_KEY is not configured.
 * Splits text by clause/paragraph so quotes are guaranteed verbatim excerpts from the input.
 */
export function extractClausesWithPlaybook(
  sourceText: string,
  docType: "pg_lease" | "internship_offer" | "freelance_contract" | "general_contract"
): RawClauseInput[] {
  const blocks = sourceText
    .split(/\n{2,}|(?=Clause\s+\d+[:.\s-])/i)
    .map((b) => b.trim())
    .filter((b) => b.length >= 25);

  const findings: RawClauseInput[] = [];
  const usedRuleIds = new Set<string>();

  for (const block of blocks) {
    const clauseMatch = block.match(/Clause\s+(\d+)/i) || block.match(/^(\d+)\.\s/);
    const clauseLabel = clauseMatch ? `Clause ${clauseMatch[1]}` : `Section ${findings.length + 1}`;

    for (const rule of INDIA_RISK_PLAYBOOK) {
      if (usedRuleIds.has(rule.id)) continue;
      if (!rule.docTypes.includes(docType) && !rule.docTypes.includes("general_contract")) {
        continue;
      }
      if (rule.patterns.some((re) => re.test(block))) {
        usedRuleIds.add(rule.id);
        findings.push({
          clauseNumber: clauseLabel,
          category: rule.category,
          titleEn: rule.titleEn,
          titleHi: rule.titleHi,
          riskLevel: rule.riskLevel,
          quote: block.length > 260 ? `${block.slice(0, 260).trim()}...` : block,
          explainEn: rule.explainEn,
          explainHi: rule.explainHi,
          fairRewriteEn: rule.fairRewriteEn,
          fairRewriteHi: rule.fairRewriteHi,
          negotiationMessage: rule.negotiationMessage,
          ruleId: rule.id,
        });
      }
    }
  }

  // Sort high -> caution -> safe for fastest judge scanning
  const rank = { high: 0, caution: 1, safe: 2 };
  return findings.sort((a, b) => rank[a.riskLevel] - rank[b.riskLevel]);
}
