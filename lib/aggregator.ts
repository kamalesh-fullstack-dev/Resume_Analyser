import OpenAI from 'openai'
import { AnalystResult, AggregatorResult } from '@/types'

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
})

function buildPrompt(jobDescription: string, results: AnalystResult[]): string {
  return `You are a Chief Talent Officer making final hiring recommendations.

You have received individual analyses for ${results.length} candidates applying for this role:

Job Description:
${jobDescription}

Individual Analyses:
${JSON.stringify(results, null, 2)}

Your task:
1. Cross-compare all candidates holistically — not just by score
2. Consider which skills matter most for this specific role
3. Rank all candidates from best to worst fit
4. Explain specifically why each candidate received their rank
5. Write a 2-3 sentence executive summary of the candidate pool

Return ONLY a JSON object in this exact format, no extra text, no markdown:
{
  "rankedCandidates": [
    {
      "candidateName": "<name>",
      "rank": <1 to ${results.length}>,
      "matchScore": <number>,
      "matchedSkills": [<list>],
      "missingSkills": [<list>],
      "verdict": "<string>",
      "suggestions": [<list>],
      "rankingReason": "<one sentence explaining this specific rank>"
    }
  ],
  "summary": "<2-3 sentence executive summary of the entire candidate pool>"
}`
}

function parseJSON(raw: string): AggregatorResult {
  let cleaned = raw.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.split('```')[1]
    if (cleaned.startsWith('json')) cleaned = cleaned.slice(4)
  }
  return JSON.parse(cleaned)
}

export async function aggregateResults(
  jobDescription: string,
  results: AnalystResult[]
): Promise<AggregatorResult> {
  const response = await client.chat.completions.create({
    model: process.env.AGGREGATOR_MODEL!,
    messages: [{ role: 'user', content: buildPrompt(jobDescription, results) }],
    temperature: 0.3,
    max_tokens: 2000,
  })

  const raw = response.choices[0].message.content ?? ''
  return parseJSON(raw)
}
