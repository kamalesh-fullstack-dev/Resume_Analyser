# Resume Ranker — Claude Context

## What this project is
A full-stack web app that ranks candidates by analysing their resumes against a job description using a multi-agent AI pattern. Built with Next.js 14, Tailwind CSS, TypeScript, and OpenRouter (free tier).

## Who is building this
Kamalesh — learning AI engineering (Week 3 of a structured plan). Teach concepts before writing code. Build step by step, explain every decision.

## Full build plan
See PLAN.md in this directory for the complete architecture, folder structure, component breakdown, and 16-step build checklist.

---

## Architecture summary

```
User types JD + uploads up to 10 resumes (PDF/DOCX)
                ↓
Frontend sends { jobDescription, resumes: [{name, text}] } to /api/analyse
                ↓
Batch 1: resumes 1–5 → 5 parallel OpenRouter analyst calls
Batch 2: resumes 6–10 → 5 parallel OpenRouter analyst calls
                ↓
11th call: Aggregator agent cross-compares all results, ranks with reasoning
                ↓
UI shows ranked candidate cards + narrative summary banner
```

## Key decisions already made
- **Option B chosen** — LLM aggregator, not code sort. Smarter ranking with reasoning.
- **Batch of 5** — avoids free tier rate limits (~20 req/min on OpenRouter)
- **No streaming** — need complete JSON from all agents before aggregator runs
- **JD typed in UI** — not uploaded as a file
- **File parsing on server** — pdf-parse + mammoth run in API route (Node.js), not browser
- **Filename = candidate name** — no personal info parsing in MVP
- **Free models only** — zero cost, use `:free` OpenRouter models

---

## Tech stack
- Next.js 14 App Router
- Tailwind CSS
- TypeScript
- OpenAI SDK (pointed at OpenRouter)
- pdf-parse (PDF text extraction)
- mammoth (DOCX text extraction)
- OpenRouter free tier

## Environment variables (.env.local)
```
OPENROUTER_API_KEY=
AI_MODEL=google/gemini-2.0-flash-exp:free
ANALYST_MODEL=google/gemini-2.0-flash-exp:free
AGGREGATOR_MODEL=google/gemini-2.0-flash-exp:free
```

---

## Folder structure
```
resume_analyser_bulk/
├── PLAN.md
├── CLAUDE.md                        ← you are here
├── .env.local
├── app/
│   ├── page.tsx                     ← main UI (idle state + results state)
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
│       └── analyse/
│           └── route.ts             ← orchestrates all agents
├── components/
│   ├── UploadZone.tsx               ← drag & drop, PDF/DOCX, max 10 files
│   ├── JobDescriptionInput.tsx      ← textarea for JD
│   ├── AnalyseButton.tsx            ← trigger + loading state
│   ├── ResultsBoard.tsx             ← ranked results container
│   ├── CandidateCard.tsx            ← individual candidate card
│   └── SummaryBanner.tsx            ← aggregator narrative at top
├── lib/
│   ├── analyser.ts                  ← analyst agent: prompt + OpenRouter call
│   ├── aggregator.ts                ← aggregator agent: prompt + OpenRouter call
│   └── fileParser.ts               ← pdf-parse + mammoth text extraction
└── types/
    └── index.ts                     ← shared TypeScript types
```

---

## TypeScript types (types/index.ts)
```ts
export interface Resume {
  name: string
  text: string
}

export interface AnalystResult {
  candidateName: string
  matchScore: number
  matchedSkills: string[]
  missingSkills: string[]
  verdict: string
  suggestions: string[]
}

export interface RankedCandidate extends AnalystResult {
  rank: number
  rankingReason: string
}

export interface AggregatorResult {
  rankedCandidates: RankedCandidate[]
  summary: string
}
```

---

## Build order checklist
- [ ] 1. Scaffold Next.js (`npx create-next-app@latest .`)
- [ ] 2. Install dependencies (`openai`, `pdf-parse`, `mammoth`)
- [ ] 3. Create `.env.local`
- [ ] 4. Define types (`types/index.ts`)
- [ ] 5. Build file parser (`lib/fileParser.ts`)
- [ ] 6. Build analyst agent (`lib/analyser.ts`)
- [ ] 7. Build aggregator agent (`lib/aggregator.ts`)
- [ ] 8. Build API route (`app/api/analyse/route.ts`)
- [ ] 9. Build `UploadZone.tsx`
- [ ] 10. Build `JobDescriptionInput.tsx`
- [ ] 11. Build `CandidateCard.tsx`
- [ ] 12. Build `SummaryBanner.tsx`
- [ ] 13. Build `ResultsBoard.tsx`
- [ ] 14. Wire everything in `page.tsx`
- [ ] 15. Test with sample resumes
- [ ] 16. Polish UI

---

## How to teach Kamalesh
- Explain WHY before HOW — always give the reason before the code
- Step by step — one file at a time, explain each line
- He types the code himself — do not write full files unless asked
- Show the concept, then let him build it
- If he's stuck, explain the specific line, not the whole file
- He learns by doing, not by reading completed code

## How to run
```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# App runs at http://localhost:3000
```

## Current status
Project directory created. Next step: run `npx create-next-app@latest .` inside resume_analyser_bulk/.
