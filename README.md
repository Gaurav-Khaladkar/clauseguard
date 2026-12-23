# ClauseGuard

**AI Fair-Deal Checker for Indian PG Leases, Internship Offers & Freelance Contracts**

Built for **Build Setu 2026: National Prototype & AI Hackathon** (Track: Artificial Intelligence & Applied ML).

> **Disclaimer:** ClauseGuard provides informational, AI-assisted contract analysis only — it is **not** formal legal advice. Always consult a qualified lawyer for high-value or disputed agreements.

## What It Does
- **Zero-Retention Upload or Paste:** Upload a PDF / phone photo of an agreement, paste clause text, or run either of the 2 pre-loaded Indian sample contracts in 1 click.
- **Hybrid Risk Auditing:** Combines Gemini Multimodal extraction (when `GEMINI_API_KEY` is configured) with a deterministic **India-Specific Risk Playbook** (`src/lib/playbook.ts`) for repeatable `0–100` Fairness Scores.
- **Anti-Hallucination Quote Grounding:** `src/lib/verifier.ts` checks every flagged quote verbatim against the source document and reports the overall Quote Match %.
- **Plain English ↔ हिंदी Toggle:** Instant side-by-side explanations, fair rewrites, and polite WhatsApp/Email counter-offer drafts.
- **Printable PDF Report:** One-click clean print-to-PDF summary using `@media print` styles.

## Tech Stack
- **App & API:** Next.js 15 (App Router, TypeScript), React 19, Tailwind CSS v4
- **Multimodal AI:** Gemini API (`generateContent` REST with strict JSON `responseSchema`; default model configurable via `GEMINI_MODEL`, defaulting to `gemini-3.8-flash`)
- **Verification Engine:** Deterministic TypeScript India Risk Playbook + normalized quote matcher
- **Deployment:** Vercel (free tier, stateless serverless route handler, zero database)

## Run Locally
```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY for live PDF/photo OCR & AI audits
npm run dev
```
Open `http://localhost:3000`. Without `GEMINI_API_KEY`, both pre-loaded sample agreements and pasted-text audits still work immediately using the local India Risk Playbook engine.

## Scripts
- `npm run dev` — Start local development server
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Create production build

## Environment Variables
| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Optional (needed for PDF/photo OCR) | Google AI Studio Gemini API key |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.8-flash` |

## Privacy
ClauseGuard is stateless by design: no user accounts, no database, and no uploaded contract bytes written to disk or retained between requests.

## Author
- **Gaurav Khaladkar** — [LinkedIn](https://www.linkedin.com/in/gaurav-khaladkar/) · [GitHub](https://github.com/Gaurav-Khaladkar)
