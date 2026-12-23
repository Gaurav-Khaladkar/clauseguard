import type { ClauseFinding, DocType, RiskLevel } from "./types";

export interface PlaybookRule {
  id: string;
  docTypes: DocType[];
  category: string;
  riskLevel: RiskLevel;
  weight: number;
  titleEn: string;
  titleHi: string;
  patterns: RegExp[];
  explainEn: string;
  explainHi: string;
  fairRewriteEn: string;
  fairRewriteHi: string;
  negotiationMessage: string;
}

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  pg_lease: "PG / Rental Lease",
  internship_offer: "Internship / Job Offer",
  freelance_contract: "Freelance Contract",
  general_contract: "Agreement",
};

export const RISK_PENALTY: Record<RiskLevel, number> = {
  high: 22,
  caution: 10,
  safe: 0,
};

/**
 * India-specific deterministic risk playbook.
 * Runs both as a fallback auditor (no API key) and as a consistent score-weighting engine
 * layered on top of Gemini multimodal extraction.
 */
export const INDIA_RISK_PLAYBOOK: PlaybookRule[] = [
  // ---- PG / Rental Leases ----
  {
    id: "pg_deposit_forfeit",
    docTypes: ["pg_lease", "general_contract"],
    category: "Deposit Forfeiture",
    riskLevel: "high",
    weight: 24,
    titleEn: "Full deposit forfeiture on early exit",
    titleHi: "समय से पहले छोड़ने पर पूरी सिक्योरिटी ज़ब्त",
    patterns: [
      /(deposit|security).{0,80}(forfeit|non[-\s]?refundable|withheld|not\s+be\s+refunded)/i,
      /(forfeit|lose).{0,50}(entire|full|whole|total).{0,40}(deposit|security)/i,
    ],
    explainEn:
      "If you leave early for exams, an internship, or an emergency, you could lose the entire security deposit instead of a fair notice-period adjustment.",
    explainHi:
      "परीक्षा, इंटर्नशिप या किसी ज़रूरत के कारण पहले घर छोड़ने पर आपकी पूरी सिक्योरिटी डिपॉज़िट ज़ब्त हो सकती है।",
    fairRewriteEn:
      "Early exit requires 30 days' written notice (or 15–30 days prorated rent deduction); the remaining security deposit shall be refunded within 15 days of handover.",
    fairRewriteHi:
      "समय से पहले छोड़ने पर 30 दिन का लिखित नोटिस (या अनुपातिक किराया कटौती) लगेगी; बाकी सिक्योरिटी 15 दिन में वापस की जाएगी।",
    negotiationMessage:
      "Could we revise the deposit clause to a prorated 15–30 day notice deduction on early exit instead of full deposit forfeiture, with balance refunded within 15 days?",
  },
  {
    id: "pg_lock_in",
    docTypes: ["pg_lease"],
    category: "Long Lock-In Period",
    riskLevel: "caution",
    weight: 12,
    titleEn: "Long or one-sided lock-in period",
    titleHi: "लंबा या एकतरफा लॉक-इन पीरियड",
    patterns: [
      /lock[-\s]?in.{0,40}(6|7|8|9|10|11|12|one\s+year|eleven|twelve)\s*(months?|yr|year)/i,
      /cannot\s+vacate.{0,50}(months?|year)/i,
    ],
    explainEn:
      "A lock-in longer than 6 months traps students when semesters, placements, or office locations change unexpectedly.",
    explainHi:
      "6 महीने से ज़्यादा का लॉक-इन पीरियड पढ़ाई, प्लेसमेंट या जॉब लोकेशन बदलने पर आपको फँसा सकता है।",
    fairRewriteEn:
      "Lock-in period shall be mutual and limited to 3 months, after which either party may exit with 30 days' written notice.",
    fairRewriteHi:
      "लॉक-इन पीरियड दोनों पक्षों के लिए 3 महीने का होगा; इसके बाद 30 दिन के लिखित नोटिस पर समझौता समाप्त किया जा सकेगा।",
    negotiationMessage:
      "Would it be possible to cap the lock-in period mutually at 3 months with a 30-day notice period afterward?",
  },
  {
    id: "pg_no_notice_entry",
    docTypes: ["pg_lease"],
    category: "Entry Without Notice",
    riskLevel: "caution",
    weight: 10,
    titleEn: "Landlord inspection without prior notice",
    titleHi: "बिना पूर्व सूचना के कमरे में प्रवेश",
    patterns: [
      /(inspect|enter).{0,60}(any\s*time|without\s+(prior\s+)?notice|no\s+notice)/i,
    ],
    explainEn:
      "Allowing entry at any time without advance notice removes basic tenant privacy and safety.",
    explainHi:
      "बिना बताए किसी भी समय कमरे में आने की शर्त आपकी निजता और सुरक्षा के खिलाफ़ है।",
    fairRewriteEn:
      "Landlord may inspect the premises between 9 AM and 7 PM only after giving at least 24 hours' prior written/WhatsApp notice, except in verified emergencies.",
    fairRewriteHi:
      "आपातस्थिति को छोड़कर मकान मालिक कम से कम 24 घंटे की पूर्व सूचना के बाद ही सुबह 9 से शाम 7 बजे के बीच निरीक्षण कर सकेंगे।",
    negotiationMessage:
      "For privacy, could we add a 24-hour advance notice requirement (WhatsApp/SMS) before routine room inspections?",
  },
  {
    id: "pg_vague_deduction",
    docTypes: ["pg_lease"],
    category: "Vague Deductions",
    riskLevel: "caution",
    weight: 10,
    titleEn: "Discretionary painting / wear-and-tear deductions",
    titleHi: "अस्पष्ट पेंटिंग या मरम्मत कटौती",
    patterns: [
      /(deduct|charge).{0,70}(painting|wear\s+and\s+tear|repair|cleaning).{0,50}(discretion|sole|arbitrary|actuals?)/i,
    ],
    explainEn:
      "Deducting painting or repair charges 'at owner's discretion' often leads to surprise flat cuts when moving out.",
    explainHi:
      "मालिक के विवेक पर पेंटिंग या मरम्मत काटने की शर्त से छोड़ते समय मनमानी कटौती हो सकती है।",
    fairRewriteEn:
      "Normal wear and tear is excluded. Any repair deduction must be supported by itemized bills and compared against dated move-in photos.",
    fairRewriteHi:
      "सामान्य उपयोग की घिसावट पर कटौती नहीं होगी। किसी भी मरम्मत कटौती के लिए पक्का बिल और शुरुआती फ़ोटो का प्रमाण ज़रूरी होगा।",
    negotiationMessage:
      "Could we clarify that normal wear and tear is excluded and any deductions require itemized bills backed by move-in photos?",
  },
  {
    id: "pg_unilateral_eviction",
    docTypes: ["pg_lease"],
    category: "Unilateral Eviction",
    riskLevel: "high",
    weight: 22,
    titleEn: "Immediate eviction without fair notice",
    titleHi: "बिना उचित नोटिस के तुरंत खाली कराने का अधिकार",
    patterns: [
      /(evict|vacate|terminate).{0,60}(immediately|24\s*hours?|48\s*hours?|sole\s+discretion|without\s+notice)/i,
    ],
    explainEn:
      "Being forced to vacate immediately leaves no time to find safe accommodation or recover your advance.",
    explainHi:
      "तुरंत कमरा खाली कराने की शर्त से नया सुरक्षित ठिकाना खोजने का समय नहीं मिलता।",
    fairRewriteEn:
      "Termination by either party requires 30 days' written notice, except for documented unlawful activity.",
    fairRewriteHi:
      "किसी भी गैर-कानूनी गतिविधि को छोड़कर, समझौता खत्म करने के लिए दोनों पक्षों को 30 दिन का लिखित नोटिस देना होगा।",
    negotiationMessage:
      "Could we make termination mutual with a standard 30-day written notice period?",
  },
  {
    id: "pg_standard_rent",
    docTypes: ["pg_lease"],
    category: "Payment Terms",
    riskLevel: "safe",
    weight: 0,
    titleEn: "Clear monthly rent schedule",
    titleHi: "स्पष्ट मासिक किराया भुगतान शर्त",
    patterns: [
      /monthly\s+rent.{0,80}(upi|bank\s+transfer|5th|fifth|1st|first|10th)/i,
    ],
    explainEn: "Standard rent amount, due date, and digital payment trail protect both tenant and landlord.",
    explainHi: "किराये की स्पष्ट राशि, तारीख़ और डिजिटल भुगतान रिकॉर्ड दोनों पक्षों के लिए सुरक्षित हैं।",
    fairRewriteEn: "Keep as written — clear digital payment terms.",
    fairRewriteHi: "यह शर्त संतुलित और स्पष्ट है — बदलाव की आवश्यकता नहीं।",
    negotiationMessage: "",
  },

  // ---- Internship & Job Offers ----
  {
    id: "intern_bond_penalty",
    docTypes: ["internship_offer", "general_contract"],
    category: "Training Bond / Penalty",
    riskLevel: "high",
    weight: 26,
    titleEn: "Heavy exit penalty or training bond",
    titleHi: "भारी ट्रेनिंग बॉन्ड या एग्ज़िट जुर्माना",
    patterns: [
      /(bond|liquidated\s+damages|penalty|training\s+cost).{0,80}(rs\.?|inr|₹|lakh|thousand|\d{4,}|pay\s+back|recover)/i,
      /(pay|reimburse).{0,50}(training|onboarding).{0,40}(cost|fee|penalty)/i,
    ],
    explainEn:
      "Penalizing interns or freshers with a large bond repayment if they leave early shifts normal hiring risk onto the student.",
    explainHi:
      "जल्दी छोड़ने पर भारी ट्रेनिंग लागत या बॉन्ड जुर्माना वसूलने की शर्त आपके करियर के विकल्प सीमित करती है।",
    fairRewriteEn:
      "Remove the flat exit penalty. If actual certified external training fees are paid by the company, only prorated documented costs apply over the stated period.",
    fairRewriteHi:
      "एकमुश्त एग्ज़िट जुर्माना हटाया जाए; केवल कंपनी द्वारा किए गए प्रमाणित बाहरी प्रशिक्षण खर्च पर अनुपातिक कटौती लागू हो।",
    negotiationMessage:
      "Could we review the training bond / exit penalty clause and remove the flat repayment, or limit it to documented external certification costs?",
  },
  {
    id: "intern_ip_grab",
    docTypes: ["internship_offer", "freelance_contract", "general_contract"],
    category: "Broad IP Assignment",
    riskLevel: "high",
    weight: 22,
    titleEn: "Overbroad IP claim on personal side projects",
    titleHi: "निजी प्रोजेक्ट्स पर भी कंपनी का IP अधिकार",
    patterns: [
      /(intellectual\s+property|ip|inventions?|code).{0,80}(all\s+projects?|personal|off[-\s]?hours?|outside\s+working|even\s+outside|sole\s+property|created\s+during\s+the\s+term)/i,
    ],
    explainEn:
      "Claiming ownership over everything you build during the term — even college, hackathon, or weekend projects on your own laptop — can block your portfolio and open-source work.",
    explainHi:
      "कार्यकाल के दौरान बनाए गए हर कोड या निजी/कॉलेज/हैकथॉन प्रोजेक्ट पर कंपनी का अधिकार आपके पोर्टफ़ोलियो और ओपन-सोर्स काम को रोक सकता है।",
    fairRewriteEn:
      "IP assignment applies solely to work created using company resources, confidential data, or directly within assigned duties. Personal, academic, and open-source projects created on personal devices remain the Intern's property.",
    fairRewriteHi:
      "IP अधिकार केवल कंपनी के संसाधनों और सौंपे गए कार्य पर लागू होंगे; निजी लैपटॉप पर बने कॉलेज और ओपन-सोर्स प्रोजेक्ट आपके रहेंगे।",
    negotiationMessage:
      "Could we narrow the IP clause so personal, academic, and open-source projects built on my own device outside work hours remain my property?",
  },
  {
    id: "intern_long_notice",
    docTypes: ["internship_offer", "general_contract"],
    category: "One-Sided Notice / Stipend",
    riskLevel: "caution",
    weight: 12,
    titleEn: "Long notice period or withheld stipend",
    titleHi: "लंबा नोटिस पीरियड या स्टाइपेंड रोकने की शर्त",
    patterns: [
      /(notice\s+period|prior\s+notice).{0,40}(60|90|two\s+months?|three\s+months?)\s*days?/i,
      /(withhold|forfeit|deduct).{0,50}(stipend|salary|certificate|experience\s+letter)/i,
    ],
    explainEn:
      "A 60–90 day notice period for an internship or withholding earned stipend/completion certificates creates unfair pressure during exams or exit.",
    explainHi:
      "इंटर्नशिप में 60–90 दिन का नोटिस पीरियड या कमाया हुआ स्टाइपेंड/सर्टिफिकेट रोकने की शर्त अनुचित है।",
    fairRewriteEn:
      "Notice period is mutual at 14 days (max 30 days). Earned stipend for days worked and an accurate completion letter shall be issued within 15 days of handover.",
    fairRewriteHi:
      "नोटिस पीरियड दोनों पक्षों के लिए 14 दिन (अधिकतम 30 दिन) होगा; किए गए कार्य का स्टाइपेंड व सर्टिफिकेट 15 दिन में दिया जाएगा।",
    negotiationMessage:
      "For an internship role, could we keep the notice period mutual at 14 days and ensure earned stipend and completion letter aren't withheld on exit?",
  },
  {
    id: "intern_non_compete",
    docTypes: ["internship_offer", "freelance_contract"],
    category: "Non-Compete Restriction",
    riskLevel: "caution",
    weight: 10,
    titleEn: "Post-exit non-compete restriction",
    titleHi: "छोड़ने के बाद प्रतिस्पर्धी काम पर रोक",
    patterns: [
      /non[-\s]?compete.{0,80}(6|12|24|one\s+year|two\s+years?|months?|any\s+competitor)/i,
    ],
    explainEn:
      "Broad post-employment non-compete clauses restrict students from taking future internships or roles in the same industry (and are generally difficult to enforce in India under Section 27 of the Contract Act).",
    explainHi:
      "छोड़ने के बाद समान इंडस्ट्री में काम न करने की शर्त आपके भविष्य के अवसर रोकती है (भारत में सामान्यतः ऐसी शर्तों को लागू करना कठिन है)।",
    fairRewriteEn:
      "Replace the post-exit non-compete with a focused confidentiality/NDA clause covering only genuine trade secrets and client lists.",
    fairRewriteHi:
      "नॉन-कम्पीट शर्त को हटाकर केवल गोपनीय जानकारी और ट्रेड सीक्रेट तक सीमित NDA रखा जाए।",
    negotiationMessage:
      "Could we replace the post-exit non-compete with a standard confidentiality (NDA) clause so I'm not restricted from future roles in the industry?",
  },
  {
    id: "intern_standard_hours",
    docTypes: ["internship_offer"],
    category: "Work Hours & Stipend",
    riskLevel: "safe",
    weight: 0,
    titleEn: "Clear stipend & payout date",
    titleHi: "स्पष्ट स्टाइपेंड और भुगतान तिथि",
    patterns: [
      /stipend.{0,80}(per\s+month|\/month|monthly).{0,60}(last\s+working|7th|5th|1st|bank)/i,
    ],
    explainEn: "Stipend amount and monthly payout schedule are clearly defined.",
    explainHi: "स्टाइपेंड की राशि और मासिक भुगतान समय स्पष्ट रूप से लिखा है।",
    fairRewriteEn: "Keep as written — clear payment terms.",
    fairRewriteHi: "यह शर्त स्पष्ट और संतुलित है।",
    negotiationMessage: "",
  },

  // ---- Freelance Contracts ----
  {
    id: "free_net60",
    docTypes: ["freelance_contract", "general_contract"],
    category: "Delayed Payment Terms",
    riskLevel: "caution",
    weight: 12,
    titleEn: "Net-60+ payment delay with no late fee",
    titleHi: "60+ दिन की देर से भुगतान शर्त",
    patterns: [
      /net[-\s]?(60|75|90|120)/i,
      /within\s+(60|75|90)\s*days?\s+of\s+invoice/i,
    ],
    explainEn: "Waiting 60–90 days after invoicing strains cash flow, especially without milestone deposits or late fees.",
    explainHi: "इनवॉइस के बाद 60–90 दिन भुगतान का इंतज़ार करना फ्रीलांसर के लिए बड़ा वित्तीय दबाव बनाता है।",
    fairRewriteEn:
      "50% advance on kickoff, 50% on final delivery payable Net-15, with 1.5%/month late fee on overdue balances.",
    fairRewriteHi:
      "शुरुआत में 50% एडवांस और डिलीवरी पर 50% भुगतान Net-15 के अंदर हो; देरी पर 1.5%/माह विलंब शुल्क लागू हो।",
    negotiationMessage:
      "Could we adjust payment terms to 50% upfront and 50% Net-15 on milestone delivery?",
  },
  {
    id: "free_unlimited_revisions",
    docTypes: ["freelance_contract", "general_contract"],
    category: "Unlimited Revisions",
    riskLevel: "high",
    weight: 20,
    titleEn: "Unlimited revisions (scope creep risk)",
    titleHi: "असीमित बदलाव (स्कोप बढ़ने का जोखिम)",
    patterns: [
      /(unlimited|endless|as\s+many).{0,30}(revisions?|changes?|edits?|modifications?)/i,
    ],
    explainEn: "Unlimited revisions allow a project to drag indefinitely without extra compensation.",
    explainHi: "असीमित संशोधनों की शर्त से प्रोजेक्ट बिना अतिरिक्त भुगतान के अनिश्चित काल तक खिंच सकता है।",
    fairRewriteEn:
      "Includes up to 2 consolidated rounds of revisions per milestone. Additional changes are billed separately at the agreed hourly/milestone rate.",
    fairRewriteHi:
      "हर माइलस्टोन पर अधिकतम 2 बार संशोधन शामिल हैं; अतिरिक्त बदलाव अलग दर से बिल किए जाएँगे।",
    negotiationMessage:
      "Could we cap revisions at 2 consolidated rounds per milestone, with extra scope quoted separately?",
  },
  {
    id: "free_zero_kill_fee",
    docTypes: ["freelance_contract", "general_contract"],
    category: "No Kill-Fee",
    riskLevel: "high",
    weight: 22,
    titleEn: "Cancellation with zero payment for completed work",
    titleHi: "प्रोजेक्ट रद्द होने पर शून्य भुगतान",
    patterns: [
      /(cancel|terminate).{0,70}(without\s+penalty|no\s+obligation|no\s+refund|nothing\s+owed|zero|nil)/i,
    ],
    explainEn: "If the client cancels halfway through, you lose income for hours already spent.",
    explainHi: "क्लाइंट के बीच में प्रोजेक्ट रद्द करने पर आपकी हो चुकी मेहनत का भुगतान डूब सकता है।",
    fairRewriteEn:
      "If Client cancels after kickoff, all completed milestones and work-in-progress hours are payable pro rata, plus a 15% kill fee on the remaining scope.",
    fairRewriteHi:
      "बीच में रद्द होने पर पूरे हुए सभी काम का भुगतान अनुपातिक रूप से देय होगा।",
    negotiationMessage:
      "If the project is paused or cancelled mid-way, could we include pro-rata payment for work completed to date?",
  },
];

export function detectDocumentType(text: string): DocType {
  const t = text.toLowerCase();
  if (/(leave\s*&\s*license|pg\s+agreement|rental\s+agreement|landlord|tenant|security\s+deposit|monthly\s+rent)/.test(t)) {
    return "pg_lease";
  }
  if (/(internship|offer\s+letter|stipend|training\s+bond|joining\s+date|probation)/.test(t)) {
    return "internship_offer";
  }
  if (/(freelance|contractor|milestone|invoice|revisions?|kill\s+fee|deliverables?)/.test(t)) {
    return "freelance_contract";
  }
  return "general_contract";
}

export function computeFairnessScore(
  findings: Array<{ riskLevel: RiskLevel; ruleId?: string }>
): { score: number; label: "High Risk" | "Needs Negotiation" | "Mostly Fair" } {
  const seenPenalty = findings.reduce((sum, f) => {
    const matchedRule = f.ruleId
      ? INDIA_RISK_PLAYBOOK.find((r) => r.id === f.ruleId)
      : undefined;
    const penalty = matchedRule ? matchedRule.weight : RISK_PENALTY[f.riskLevel];
    return sum + penalty;
  }, 0);

  const score = Math.max(8, Math.min(100, 100 - seenPenalty));
  const label =
    score < 50
      ? "High Risk"
      : score < 78
        ? "Needs Negotiation"
        : "Mostly Fair";

  return { score, label };
}

export function buildWhatsappDraft(
  docName: string,
  findings: ClauseFinding[]
): string {
  const actionable = findings.filter((f) => f.riskLevel !== "safe" && f.negotiationMessage);
  if (actionable.length === 0) {
    return `Hi, I reviewed "${docName}" and everything looks clear and balanced. Ready to proceed!`;
  }
  const bullets = actionable
    .slice(0, 4)
    .map((f, i) => `${i + 1}. (${f.clauseNumber}) ${f.negotiationMessage}`)
    .join("\n");
  return `Hi, I reviewed "${docName}" and would love to finalize once we clarify a few quick points:\n\n${bullets}\n\nHappy to discuss and sign right after. Thanks!`;
}
