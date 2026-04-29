'use client'

import { useState } from 'react'
import JobDescriptionInput from '@/components/JobDescriptionInput'
import UploadZone from '@/components/UploadZone'
import ResultsBoard from '@/components/ResultsBoard'
import { AggregatorResult } from '@/types'

type State = 'idle' | 'loading' | 'results'

export default function Home() {
  const [jobDescription, setJobDescription] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [state, setState] = useState<State>('idle')
  const [result, setResult] = useState<AggregatorResult | null>(null)
  const [error, setError] = useState('')

  async function handleAnalyse() {
    if (!jobDescription.trim()) return setError('Please enter a job description.')
    if (files.length === 0) return setError('Please upload at least one resume.')

    setError('')
    setState('loading')

    try {
      const formData = new FormData()
      formData.append('jobDescription', jobDescription)
      files.forEach((f) => formData.append('resumes', f))

      const res = await fetch('/api/analyse', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Analysis failed')

      setResult(data)
      setState('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      setState('idle')
    }
  }

  function handleReset() {
    setJobDescription('')
    setFiles([])
    setResult(null)
    setError('')
    setState('idle')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <div className="max-w-3xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Resume Ranker
          </h1>
          <p className="mt-2 text-gray-500 text-sm">
            Upload up to 10 resumes · AI analyses and ranks every candidate
          </p>
        </div>

        {/* Results view */}
        {state === 'results' && result && (
          <ResultsBoard result={result} onReset={handleReset} />
        )}

        {/* Upload view */}
        {state !== 'results' && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
            <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />
            <UploadZone files={files} onChange={setFiles} />

            {error && (
              <p className="text-sm text-red-500 bg-red-50 rounded-lg px-4 py-2">{error}</p>
            )}

            <button
              onClick={handleAnalyse}
              disabled={state === 'loading'}
              className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow"
            >
              {state === 'loading' ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Analysing candidates...
                </span>
              ) : (
                'Analyse & Rank Candidates'
              )}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
