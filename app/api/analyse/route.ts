import { NextRequest, NextResponse } from 'next/server'
import { analyseResume } from '@/lib/analyser'
import { aggregateResults } from '@/lib/aggregator'
import { extractText } from '@/lib/fileParser'
import { Resume, AnalystResult } from '@/types'

async function runBatch(jobDescription: string, resumes: Resume[]): Promise<AnalystResult[]> {
  return Promise.all(resumes.map((r) => analyseResume(jobDescription, r)))
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const jobDescription = formData.get('jobDescription') as string
    const files = formData.getAll('resumes') as File[]

    if (!jobDescription?.trim()) {
      return NextResponse.json({ error: 'Job description is required' }, { status: 400 })
    }

    if (!files.length || files.length > 10) {
      return NextResponse.json({ error: 'Upload between 1 and 10 resumes' }, { status: 400 })
    }

    // Parse all files to plain text
    const resumes: Resume[] = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer())
        const text = await extractText(buffer, file.name)
        return { name: file.name, text }
      })
    )

    // Run analyst agents in batches of 5
    const batch1 = resumes.slice(0, 5)
    const batch2 = resumes.slice(5)

    const results1 = await runBatch(jobDescription, batch1)
    const results2 = batch2.length > 0 ? await runBatch(jobDescription, batch2) : []
    const allResults = [...results1, ...results2]

    // Run aggregator agent
    const aggregated = await aggregateResults(jobDescription, allResults)

    return NextResponse.json(aggregated)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 500 })
  }
}
