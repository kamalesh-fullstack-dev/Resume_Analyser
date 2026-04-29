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
