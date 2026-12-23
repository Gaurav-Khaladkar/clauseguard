import type { SampleContract } from "./types";

export const SAMPLE_CONTRACTS: SampleContract[] = [
  {
    id: "pg-lease-pune",
    name: "PG_Leave_and_License_Pune_11mo.pdf",
    shortLabel: "PG Rental Lease (Pune)",
    documentType: "pg_lease",
    description: "11-month student PG agreement with hidden deposit forfeiture, unannounced entry & vague deductions.",
    text: `LEAVE AND LICENSE (PG) AGREEMENT — PUNE

Clause 1 — Parties & Premises
This Agreement is entered between the Owner (Licensor) and the Tenant (Licensee) for one furnished single-occupancy room located in Kothrud, Pune, for a term of 11 months.

Clause 4 — Monthly Rent
Tenant shall pay monthly rent of Rs. 12,000 on or before the 5th day of each calendar month via UPI or bank transfer. Electricity above the shared baseline shall be split equally based on the sub-meter reading.

Clause 6 — Lock-In Period
The Tenant shall be bound by a mandatory lock-in period of 11 months from the date of possession and cannot vacate early under any academic, medical, or employment circumstance.

Clause 7 — Security Deposit & Lock-In Forfeiture
Rs. 36,000 security deposit paid at move-in shall be FULLY FORFEITED and not be refunded if the Tenant exits before completion of 11 months, regardless of reason.

Clause 9 — Inspection & Deductions
The Owner may inspect the room at any time without prior notice. Upon move-out, Owner may deduct painting, cleaning, repair, and wear and tear charges at the Owner's sole discretion.

Clause 11 — Termination
The Owner reserves the right to evict or ask the Tenant to vacate immediately without notice if house rules are deemed violated at the Owner's sole discretion.`,
  },
  {
    id: "internship-offer-bond",
    name: "Software_Intern_Offer_Letter.pdf",
    shortLabel: "Internship Offer Letter",
    documentType: "internship_offer",
    description: "Tech internship offer with ₹50,000 training bond, broad personal IP grab & 60-day notice.",
    text: `INTERNSHIP OFFER LETTER — SOFTWARE ENGINEERING

Clause 1 — Role & Duration
You are offered a 6-month full-time Software Engineering Internship (remote/hybrid). Working hours are 10:00 AM to 7:00 PM IST, Monday through Friday.

Clause 3 — Monthly Stipend
You will receive a stipend of Rs. 20,000 per month, credited via bank transfer on the last working day of each month after timesheet approval.

Clause 5 — Training Bond & Early Exit Penalty
In consideration of onboarding and mentoring, if you discontinue the internship before 6 months, you agree to pay a liquidated damages training bond penalty of Rs. 50,000 to reimburse training cost.

Clause 8 — Intellectual Property Ownership
All intellectual property, code, designs, and inventions created during the term — including personal projects, hackathon submissions, and code written outside working hours on personal devices — shall be the sole property of the Company.

Clause 10 — Notice Period & Certificate
The Intern must serve a mandatory notice period of 60 days prior to resignation. Failure to serve the full notice allows the Company to withhold the final stipend and internship completion certificate.

Clause 12 — Post-Exit Restriction
Upon completion or termination, the Intern agrees to a non-compete restriction for 12 months barring engagement with any competitor in software or SaaS services.`,
  },
];

export function findSampleById(id: string): SampleContract | undefined {
  return SAMPLE_CONTRACTS.find((s) => s.id === id);
}
