import { AggregatorResult } from '@/types'
import SummaryBanner from './SummaryBanner'
import CandidateCard from './CandidateCard'

interface Props {
  result: AggregatorResult
  onReset: () => void
}

export default function ResultsBoard({ result, onReset }: Props) {
  const top = result.rankedCandidates[0]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">
          {result.rankedCandidates.length} Candidates Ranked
        </h2>
        <button
          onClick={onReset}
          className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition"
        >
          ← Start Over
        </button>
      </div>

      <SummaryBanner summary={result.summary} topCandidate={top?.candidateName ?? ''} />

      <div className="grid gap-4">
        {result.rankedCandidates.map((c) => (
          <CandidateCard key={c.rank} candidate={c} />
        ))}
      </div>
    </div>
  )
}
