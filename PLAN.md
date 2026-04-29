# Resume Ranker — Build Plan

## What we're building
A full-stack web app that accepts a job description (typed in UI) + up to 10 resumes (PDF/DOCX uploaded), analyses each resume against the JD using AI, and ranks candidates using a multi-agent pattern.

---

## Architecture: Option B — 10 Analyst Agents + 1 LLM Aggregator

```
User types JD + uploads up to 10 resumes (PDF/DOCX)
                    ↓
Frontend parses files to plain text (pdf-parse, mammoth)
                    ↓
POST /api/analyse  { jobDescription, resumes: [{name, text}] }
                    ↓
Batch 1: Resumes 1–5 → 5 parallel OpenRouter calls
Batch 2: Resumes 6–10 → 5 parallel OpenRouter calls
                    ↓
All 10 analyst results collected
                    ↓
Aggregator Agent (11th LLM call) — reads all 10 results,
ranks candidates with reasoning, produces narrative summary
                    ↓
Response: { rankedCandidates[], aggregatorSummary }
                    ↓
UI renders ranked cards + summary banner
```

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Next.js 14 (App Router) | Full-stack framework |
| Tailwind CSS | Styling |
| TypeScript | Type safety |
| OpenAI SDK | Call OpenRouter API |
| pdf-parse | Extract text from PDF files |
| mammoth | Extract text from DOCX files |
| OpenRouter (free tier) | LLM API — free models |

---

## Folder Structure

```
resume_analyser_bulk/
├── PLAN.md                          ← this file
├── .env.local                       ← OPENROUTER_API_KEY, AI_MODEL
├── app/
│   ├── page.tsx                     ← main UI page
│   ├── layout.tsx                   ← root layout
│   ├── globals.css                  ← global styles
│   └── api/
│       └── analyse/
│           └── route.ts             ← API route: orchestrates all agents
├── components/
│   ├── UploadZone.tsx               ← drag & drop file upload (PDF/DOCX)
│   ├── JobDescriptionInput.tsx      ← textarea for JD
│   ├── AnalyseButton.tsx            ← trigger button + loading state
│   ├── ResultsBoard.tsx             ← ranked results container
│   ├── CandidateCard.tsx            ← individual candidate result card
│   └── SummaryBanner.tsx           ← aggregator narrative at top
├── lib/
│   ├── analyser.ts                  ← analyst agent prompt + OpenRouter call
│   ├── aggregator.ts                ← aggregator agent prompt + OpenRouter call
│   └── fileParser.ts               ← pdf-parse + mammoth text extraction
├── types/
│   └── index.ts                     ← shared TypeScript types
└── package.json
```

---

## TypeScript Types (types/index.ts)

```ts
export interface Resume {
  name: string       // filename
  text: string       // extracted plain text
}

export interface AnalystResult {
  candidateName: string
  matchScore: number          // 0–100
  matchedSkills: string[]
  missingSkills: string[]
  verdict: string
  suggestions: string[]
}

export interface AggregatorResult {
  rankedCandidates: RankedCandidate[]
  summary: string             // narrative paragraph
}

export interface RankedCandidate extends AnalystResult {
  rank: number
  rankingReason: string       // why this rank specifically
}
```

---

## API Route Logic (app/api/analyse/route.ts)

```
1. Parse request body → { jobDescription, resumes[] }
2. Validate: 1–10 resumes, JD not empty
3. Batch 1: analyst(resumes[0–4]) — Promise.all of 5 calls
4. Batch 2: analyst(resumes[5–9]) — Promise.all of remaining
5. Merge results from both batches
6. Pass all results to aggregator agent
7. Return { rankedCandidates, summary }
```

---

## Analyst Agent Prompt (lib/analyser.ts)

- Role: Senior technical recruiter
- Input: job description + one resume text
- Chain of Thought: list JD requirements → check resume → identify gaps → score
- Output: strict JSON (AnalystResult shape)
- Temperature: 0.2 (consistent, analytical)
- Max tokens: 1000

## Aggregator Agent Prompt (lib/aggregator.ts)

- Role: Chief Talent Officer making final hiring recommendations
- Input: job description + all 10 AnalystResult JSONs
- Task: cross-compare candidates, rank 1–N, explain each rank, write summary
- Output: strict JSON (AggregatorResult shape)
- Temperature: 0.3
- Max tokens: 2000

---

## UI Pages & Components

### page.tsx — two states
- **State 1 (idle):** JD textarea + upload zone + analyse button
- **State 2 (results):** Summary banner + ranked candidate cards + "Start Over" button

### UploadZone.tsx
- Drag & drop or click to select
- Accepts .pdf, .doc, .docx only
- Max 10 files, shows file list with remove option
- Parse files to text in browser before sending

### CandidateCard.tsx
- Rank badge (#1, #2...)
- Candidate name (from filename)
- Match score with colour-coded progress bar (green ≥70, yellow ≥50, red <50)
- Matched skills → green badges
- Missing skills → red badges
- Verdict text
- Expandable suggestions section
- Ranking reason from aggregator

### SummaryBanner.tsx
- Aggregator's narrative summary at the top of results
- Highlighted top pick

---

## Environment Variables (.env.local)

```
OPENROUTER_API_KEY=your-key-here
AI_MODEL=google/gemini-2.0-flash-exp:free
ANALYST_MODEL=google/gemini-2.0-flash-exp:free
AGGREGATOR_MODEL=google/gemini-2.0-flash-exp:free
```

---

## Build Order (step by step)

1. [ ] Scaffold Next.js project (`npx create-next-app@latest`)
2. [ ] Install dependencies (`openai`, `pdf-parse`, `mammoth`)
3. [ ] Create `.env.local` with API key
4. [ ] Define types (`types/index.ts`)
5. [ ] Build file parser (`lib/fileParser.ts`)
6. [ ] Build analyst agent (`lib/analyser.ts`)
7. [ ] Build aggregator agent (`lib/aggregator.ts`)
8. [ ] Build API route (`app/api/analyse/route.ts`)
9. [ ] Build `UploadZone.tsx`
10. [ ] Build `JobDescriptionInput.tsx`
11. [ ] Build `CandidateCard.tsx`
12. [ ] Build `SummaryBanner.tsx`
13. [ ] Build `ResultsBoard.tsx`
14. [ ] Wire everything in `page.tsx`
15. [ ] Test with sample resumes
16. [ ] Polish UI

---

## Key Decisions

- **No streaming on API route** — we need all 10 results before aggregator runs
- **Batch of 5** — avoids free tier rate limits (20 req/min)
- **File parsing on server** — pdf-parse and mammoth run in Node.js (API route), not browser
- **Free models** — use `:free` OpenRouter models, zero cost
- **Filename as candidate name** — no resume parsing for personal info in MVP
