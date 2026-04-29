import { RankedCandidate } from '@/types'

interface Props {
  candidate: RankedCandidate
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-400' : 'bg-red-400'
  return (
    <div className="w-full bg-gray-100 rounded-full h-2">
      <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${score}%` }} />
    </div>
  )
}

const rankColors: Record<number, string> = {
  1: 'bg-yellow-400 text-yellow-900',
  2: 'bg-gray-300 text-gray-700',
  3: 'bg-orange-300 text-orange-800',
}

export default function CandidateCard({ candidate }: Props) {
  const rankStyle = rankColors[candidate.rank] ?? 'bg-indigo-100 text-indigo-700'

  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-6 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`text-sm font-bold px-3 py-1 rounded-full ${rankStyle}`}>
            #{candidate.rank}
          </span>
          <div>
            <p className="font-semibold text-gray-900 text-base">{candidate.candidateName}</p>
            <p className="text-xs text-gray-400">{candidate.verdict}</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-2xl font-bold text-indigo-600">{candidate.matchScore}</p>
          <p className="text-xs text-gray-400">/ 100</p>
        </div>
      </div>

      {/* Score bar */}
      <ScoreBar score={candidate.matchScore} />

      {/* Ranking reason */}
      <p className="text-xs text-gray-500 italic border-l-2 border-indigo-200 pl-3">
        {candidate.rankingReason}
      </p>

      {/* Skills */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Matched Skills</p>
          <div className="flex flex-wrap gap-1">
            {candidate.matchedSkills.map((s, i) => (
              <span key={i} className="text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Missing Skills</p>
          <div className="flex flex-wrap gap-1">
            {candidate.missingSkills.map((s, i) => (
              <span key={i} className="text-xs bg-red-50 text-red-600 border border-red-200 rounded-full px-2 py-0.5">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {candidate.suggestions.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Suggestions</p>
          <ul className="space-y-1">
            {candidate.suggestions.map((s, i) => (
              <li key={i} className="text-xs text-gray-600 flex gap-2">
                <span className="text-indigo-400">→</span> {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
