import OpenAI from 'openai'
import { AnalystResult, Resume } from '@/types'

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
})

function buildPrompt(jobDescription: string, resume: Resume): string {
  return `You are a senior technical recruiter with 10 years of experience hiring software engineers.

Analyse how well this resume matches the job description using the following steps:
1. List the key skills and requirements from the job description
2. Check which of those the resume demonstrates
3. Identify what is clearly missing
4. Calculate a match score out of 100

Job Description:
${jobDescription}

Resume (${resume.name}):
${resume.text}

Return ONLY a JSON object in this exact format, no extra text, no markdown:
{
  "candidateName": "${resume.name.replace(/\.[^.]+$/, '')}",
  "matchScore": <number 0-100>,
  "matchedSkills": [<list of matched skill strings>],
  "missingSkills": [<list of missing skill strings>],
  "verdict": "<one sentence summary of this candidate>",
  "suggestions": [<2-3 specific improvement suggestions>]
}`
}

function parseJSON(raw: string): AnalystResult {
  let cleaned = raw.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.split('```')[1]
    if (cleaned.startsWith('json')) cleaned = cleaned.slice(4)
  }
  return JSON.parse(cleaned)
}

export async function analyseResume(jobDescription: string, resume: Resume): Promise<AnalystResult> {
  const response = await client.chat.completions.create({
    model: process.env.ANALYST_MODEL!,
    messages: [{ role: 'user', content: buildPrompt(jobDescription, resume) }],
    temperature: 0.2,
    max_tokens: 1000,
  })

  const raw = response.choices[0].message.content ?? ''
  return parseJSON(raw)
}
