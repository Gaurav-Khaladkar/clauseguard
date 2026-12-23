export type RiskLevel = "high" | "caution" | "safe";

export type DocType =
  | "pg_lease"
  | "internship_offer"
  | "freelance_contract"
  | "general_contract";

export type AuditMode = "gemini" | "playbook";

export type MatchType = "exact" | "normalized" | "unverified";

export interface ClauseFinding {
  id: string;
  clauseNumber: string;
  category: string;
  titleEn: string;
  titleHi: string;
  riskLevel: RiskLevel;
  quote: string;
  verified: boolean;
  matchType: MatchType;
  explainEn: string;
  explainHi: string;
  fairRewriteEn: string;
  fairRewriteHi: string;
  negotiationMessage: string;
  ruleId?: string;
  penaltyPoints: number;
}

export interface AuditResult {
  documentName: string;
  documentType: DocType;
  documentTypeLabel: string;
  auditMode: AuditMode;
  modelUsed: string;
  fairnessScore: number;
  scoreLabel: "High Risk" | "Needs Negotiation" | "Mostly Fair";
  summaryEn: string;
  summaryHi: string;
  readabilityWarning?: string;
  sourceText: string;
  findings: ClauseFinding[];
  stats: {
    high: number;
    caution: number;
    safe: number;
    verifiedCount: number;
    quoteMatchRate: number;
    latencyMs: number;
  };
  whatsappDraftFull: string;
  disclaimer: string;
  analyzedAt: string;
}

export interface SampleContract {
  id: string;
  name: string;
  shortLabel: string;
  documentType: DocType;
  description: string;
  text: string;
}

export interface RawClauseInput {
  clauseNumber: string;
  category: string;
  titleEn: string;
  titleHi: string;
  riskLevel: RiskLevel;
  quote: string;
  explainEn: string;
  explainHi: string;
  fairRewriteEn: string;
  fairRewriteHi: string;
  negotiationMessage: string;
  ruleId?: string;
}
